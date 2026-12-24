"""更新天氣預報與官方公園公告，寫到 data/updates.json 和 data/updates.js。

    python scripts\\update_data.py

天氣優先用中央氣象署（需要授權碼）；沒有授權碼或氣象署讀不到時，改用 Open-Meteo。
授權碼放在環境變數 CWA_API_KEY，或專案資料夾的 cwa_key.txt（這個檔案不會上傳）。
"""
from datetime import datetime, timedelta, timezone
from html.parser import HTMLParser
from pathlib import Path
import os
import re
import sys
from urllib.error import URLError
from urllib.parse import urlencode, urljoin, urlparse
from urllib.request import HTTPRedirectHandler, Request, build_opener
import json


ROOT = Path(__file__).resolve().parents[1]
OUTPUT = ROOT / "data" / "updates.json"
OUTPUT_JS = ROOT / "data" / "updates.js"
KEY_FILE = ROOT / "cwa_key.txt"
TAIPEI_TIME = timezone(timedelta(hours=8))
TAIPEI_HOST = "pkl.gov.taipei"
NEW_TAIPEI_HOST = "www.hrcm.ntpc.gov.tw"
CWA_HOST = "opendata.cwa.gov.tw"
# 中央氣象署「鄉鎮天氣預報－未來 1 週」的資料編號。
CWA_DATASETS = {
    "臺北": "F-D0047-063", "新北": "F-D0047-071", "桃園": "F-D0047-007",
    "臺中": "F-D0047-075", "臺南": "F-D0047-079", "高雄": "F-D0047-067",
}
SOURCES = [
    (
        "臺北市",
        f"https://{TAIPEI_HOST}/",
        TAIPEI_HOST,
    ),
    (
        "新北市",
        f"https://{NEW_TAIPEI_HOST}/News/Infomation",
        NEW_TAIPEI_HOST,
    ),
]


def read_places():
    """景點直接讀 spots.js，改景點時不必再改這裡。"""
    text = (ROOT / "spots.js").read_text(encoding="utf-8")
    places = []
    for line in text.splitlines():
        fields = dict(re.findall(r"(\w+):'([^']*)'", line))
        position = re.search(r"lat:([\d.]+),lng:([\d.]+)", line)
        if "name" in fields and position:
            places.append(
                {
                    "name": fields["name"],
                    "area": fields.get("area", ""),
                    "district": fields.get("district", ""),
                    "lat": float(position.group(1)),
                    "lng": float(position.group(2)),
                }
            )
    if not places:
        raise ValueError("spots.js 裡找不到景點座標")
    return places


PLACES = read_places()


def read_key():
    key = os.environ.get("CWA_API_KEY", "").strip()
    if not key and KEY_FILE.exists():
        key = KEY_FILE.read_text(encoding="utf-8-sig").strip()
    return key


class SameHostRedirect(HTTPRedirectHandler):
    def __init__(self, host):
        self.host = host

    def redirect_request(self, request, response, code, message, headers, new_url):
        target = urlparse(new_url)
        if target.scheme != "https" or target.hostname != self.host:
            raise URLError("拒絕導向非允許的 HTTPS 網域")
        return super().redirect_request(
            request, response, code, message, headers, new_url
        )


class Links(HTMLParser):
    def __init__(self):
        super().__init__(convert_charrefs=True)
        self.items = []
        self.href = None
        self.text = []

    def handle_starttag(self, tag, attrs):
        if tag == "a" and self.href is None:
            self.href = dict(attrs).get("href")
            self.text = []

    def handle_data(self, data):
        if self.href is not None:
            self.text.append(data)

    def handle_endtag(self, tag):
        if tag == "a" and self.href is not None:
            self.items.append((self.href, " ".join(" ".join(self.text).split())))
            self.href = None
            self.text = []


def fetch(url, host, accept, limit=2_000_000):
    parsed = urlparse(url)
    if parsed.scheme != "https" or parsed.hostname != host:
        raise ValueError("資料來源網址不在允許清單")
    request = Request(url, headers={"User-Agent": "PicnicMap/1.0", "Accept": accept})
    opener = build_opener(SameHostRedirect(host))
    try:
        with opener.open(request, timeout=25) as response:
            if response.status != 200:
                raise ValueError(f"資料來源回應錯誤：HTTP {response.status}")
            if urlparse(response.geturl()).hostname != host:
                raise ValueError("資料來源重新導向到未允許的網域")
            content = response.read(limit + 1)
    except URLError as error:
        # 不把完整網址印出來，網址裡可能有授權碼。
        reason = getattr(error, "code", None) or getattr(error, "reason", error)
        raise ValueError(f"{host} 讀取失敗：{reason}") from None
    if len(content) > limit:
        raise ValueError("資料來源超過大小限制")
    return content


# ── 中央氣象署 ─────────────────────────────────────────


def element_value(time_block, *keys):
    """從一個時段裡取出指定欄位，沒有或是「-」就回傳 None。"""
    for value in time_block.get("ElementValue", []):
        for key in keys:
            if key in value and str(value[key]).strip() not in ("", "-"):
                return str(value[key]).strip()
    return None


def parse_cwa(data, district):
    """把氣象署某個行政區的 12 小時預報，整理成一天一筆。"""
    records = data.get("records", {})
    groups = records.get("Locations") or records.get("locations") or []
    locations = [
        location
        for group in groups
        for location in group.get("Location") or group.get("location") or []
    ]
    match = [x for x in locations if x.get("LocationName") == district]
    if not match:
        raise ValueError(f"氣象署資料裡找不到「{district}」")
    by_date = {}
    for element in match[0].get("WeatherElement", []):
        name = element.get("ElementName")
        for block in element.get("Time", []):
            start = block.get("StartTime", "")
            if len(start) < 13:
                continue
            day = by_date.setdefault(start[:10], {"high": [], "low": [], "rain": {}, "wx": {}})
            daytime = 6 <= int(start[11:13]) < 18
            if name == "最高溫度":
                value = element_value(block, "MaxTemperature")
                if value is not None:
                    day["high"].append(float(value))
            elif name == "最低溫度":
                value = element_value(block, "MinTemperature")
                if value is not None:
                    day["low"].append(float(value))
            elif name == "12小時降雨機率":
                value = element_value(block, "ProbabilityOfPrecipitation")
                if value is not None:
                    day["rain"][daytime] = float(value)
            elif name == "天氣現象":
                value = element_value(block, "Weather")
                if value is not None:
                    day["wx"][daytime] = value
    days = []
    for date in sorted(by_date):
        day = by_date[date]
        if not day["high"] or not day["low"]:
            continue
        # 野餐看白天：有白天時段就用白天的降雨機率和天氣，沒有（例如今天已入夜）才用夜間。
        rain = day["rain"].get(True, day["rain"].get(False))
        wx = day["wx"].get(True, day["wx"].get(False))
        entry = {
            "date": date,
            "maxC": round(max(day["high"])),
            "minC": round(min(day["low"])),
            "rainProbability": None if rain is None else round(rain),
        }
        if wx:
            entry["wx"] = wx[:20]
        days.append(entry)
    if len(days) < 3:
        raise ValueError(f"氣象署「{district}」的預報資料不完整")
    return days[:7]


def get_weather_cwa(key):
    datasets = {}
    results = []
    for place in PLACES:
        dataset = CWA_DATASETS.get(place["area"])
        if not dataset or not place["district"]:
            raise ValueError(f"{place['name']} 在 spots.js 裡沒有填 area 或 district")
        if dataset not in datasets:
            query = urlencode(
                {
                    "Authorization": key,
                    "format": "JSON",
                    "ElementName": "最高溫度,最低溫度,12小時降雨機率,天氣現象",
                }
            )
            url = f"https://{CWA_HOST}/api/v1/rest/datastore/{dataset}?{query}"
            datasets[dataset] = json.loads(fetch(url, CWA_HOST, "application/json", 8_000_000))
        results.append(
            {
                "name": place["name"],
                "district": place["district"],
                "days": parse_cwa(datasets[dataset], place["district"]),
            }
        )
    return results


# ── Open-Meteo（備用）──────────────────────────────────


def get_weather_open_meteo():
    results = []
    for place in PLACES:
        name = place["name"]
        query = urlencode(
            {
                "latitude": place["lat"],
                "longitude": place["lng"],
                "daily": "temperature_2m_max,temperature_2m_min,precipitation_probability_max",
                "timezone": "Asia/Taipei",
                "forecast_days": 7,
            }
        )
        url = f"https://api.open-meteo.com/v1/forecast?{query}"
        data = json.loads(fetch(url, "api.open-meteo.com", "application/json"))
        daily = data.get("daily", {})
        dates = daily.get("time", [])
        highs = daily.get("temperature_2m_max", [])
        lows = daily.get("temperature_2m_min", [])
        rain = daily.get("precipitation_probability_max", [])
        if not dates or not (len(dates) == len(highs) == len(lows) == len(rain) == 7):
            raise ValueError(f"{name} 的天氣預報資料不完整")
        days = []
        for date, high, low, probability in zip(dates, highs, lows, rain):
            if not all(isinstance(value, (int, float)) for value in (high, low, probability)):
                raise ValueError(f"{name} 的天氣資料格式不正確")
            days.append(
                {
                    "date": date,
                    "maxC": round(high),
                    "minC": round(low),
                    "rainProbability": round(probability),
                }
            )
        results.append({"name": name, "days": days})
    return results


def get_weather():
    """回傳（來源名稱, 預報）。"""
    key = read_key()
    if key:
        try:
            return "中央氣象署", get_weather_cwa(key)
        except (ValueError, KeyError, TypeError) as error:
            print(f"中央氣象署讀取失敗，改用 Open-Meteo：{error}")
    else:
        print("沒有中央氣象署授權碼，改用 Open-Meteo。")
    return "Open-Meteo", get_weather_open_meteo()


# ── 官方公告 ───────────────────────────────────────────


def get_notices():
    results = []
    today = datetime.now(TAIPEI_TIME).date()
    relevant = ("公園", "河濱", "草地")
    updates = ("公告", "施工", "封閉", "休園", "暫停", "維護", "整修", "管制", "活動")
    for city, source_url, host in SOURCES:
        content = fetch(source_url, host, "text/html")
        parser = Links()
        parser.feed(content.decode("utf-8", errors="replace"))
        seen = set()
        city_results = []
        for href, title in parser.items:
            title = " ".join(title.split())
            target = urlparse(urljoin(source_url, href))
            path = target.path.casefold()
            event_date = re.search(r"(?<!\d)(\d{3})年(\d{1,2})月(\d{1,2})日", title)
            if event_date:
                year, month, day = (int(part) for part in event_date.groups())
                try:
                    event_day = datetime(year + 1911, month, day).date()
                except ValueError:
                    continue
                if event_day < today:
                    continue
            published_date = re.match(r"^(\d{3})-(\d{1,2})-(\d{1,2})\b", title)
            if published_date:
                year, month, day = (int(part) for part in published_date.groups())
                try:
                    published = datetime(year + 1911, month, day).date()
                except ValueError:
                    continue
                if published < today - timedelta(days=45) or published > today:
                    continue
            if (
                not title
                or not any(word in title for word in relevant)
                or not any(word in title for word in updates)
                or target.scheme != "https"
                or target.hostname != host
                or (city == "臺北市" and not path.endswith("news_content.aspx"))
                or (city == "新北市" and "/news/infomation/detail/" not in path)
                or target.geturl() in seen
            ):
                continue
            seen.add(target.geturl())
            city_results.append(
                {"city": city, "title": title[:160], "url": target.geturl()}
            )
            if len(city_results) == 5:
                break
        if city_results:
            results.extend(city_results)
        else:
            results.append(
                {"city": city, "title": "查看最新官方公告", "url": source_url}
            )
    return results


def previous_notices():
    try:
        return json.loads(OUTPUT.read_text(encoding="utf-8")).get("notices", [])
    except (OSError, ValueError):
        return []


def main():
    if hasattr(sys.stdout, "reconfigure"):
        sys.stdout.reconfigure(encoding="utf-8", errors="replace")
    source, weather = get_weather()
    try:
        notices = get_notices()
    except (ValueError, URLError, OSError) as error:
        # 公告網站偶爾連不上，不要因此讓天氣也沒更新。
        print(f"官方公告讀取失敗，沿用上次的公告：{error}")
        notices = previous_notices()
    data = {
        "updatedAt": datetime.now(TAIPEI_TIME).isoformat(timespec="seconds"),
        "weatherSource": source,
        "weather": weather,
        "notices": notices,
    }
    OUTPUT.parent.mkdir(exist_ok=True)
    OUTPUT.write_text(json.dumps(data, ensure_ascii=False, indent=2) + "\n", encoding="utf-8")
    # 網頁讀這個檔案（用 <script> 載入，直接點開 index.html 也讀得到）。
    compact = json.dumps(data, ensure_ascii=False, separators=(",", ":")).replace("</", "<\\/")
    OUTPUT_JS.write_text(
        f"// 由 scripts/update_data.py 產生，請勿手動修改。\nwindow.UPDATES = {compact};\n",
        encoding="utf-8",
    )
    print(f"已更新天氣（{source}）：{len(weather)} 個地點預報、{len(notices)} 則官方公告")


if __name__ == "__main__":
    main()
