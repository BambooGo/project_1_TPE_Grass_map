from datetime import datetime, timedelta, timezone
from html.parser import HTMLParser
from pathlib import Path
import re
from urllib.error import URLError
from urllib.parse import urlencode, urljoin, urlparse
from urllib.request import HTTPRedirectHandler, Request, build_opener
import json


ROOT = Path(__file__).resolve().parents[1]
OUTPUT = ROOT / "data" / "updates.json"
TAIPEI_HOST = "pkl.gov.taipei"
NEW_TAIPEI_HOST = "www.hrcm.ntpc.gov.tw"
PLACES = [
    ("大安森林公園", 25.0298, 121.5354),
    ("大湖公園／大溝溪", 25.1036, 121.6015),
    ("大佳河濱公園", 25.0723, 121.5374),
    ("華中河濱公園", 25.0106, 121.4886),
    ("迎風河濱公園", 25.0758, 121.5528),
    ("青年公園", 25.0227, 121.5067),
    ("新北大都會公園", 25.0604, 121.4843),
    ("二重疏洪道", 25.0588, 121.4724),
]
SOURCES = [
    (
        "台北市",
        f"https://{TAIPEI_HOST}/",
        TAIPEI_HOST,
    ),
    (
        "新北市",
        f"https://{NEW_TAIPEI_HOST}/News/Infomation",
        NEW_TAIPEI_HOST,
    ),
]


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


def fetch(url, host, accept):
    parsed = urlparse(url)
    if parsed.scheme != "https" or parsed.hostname != host:
        raise ValueError("資料來源網址不在允許清單")
    request = Request(url, headers={"User-Agent": "PicnicMap/1.0", "Accept": accept})
    opener = build_opener(SameHostRedirect(host))
    with opener.open(request, timeout=25) as response:
        if response.status != 200:
            raise ValueError(f"資料來源回應錯誤：HTTP {response.status}")
        if urlparse(response.geturl()).hostname != host:
            raise ValueError("資料來源重新導向到未允許的網域")
        content = response.read(2_000_001)
        if len(content) > 2_000_000:
            raise ValueError("資料來源超過大小限制")
        return content


def get_weather():
    results = []
    for name, latitude, longitude in PLACES:
        query = urlencode(
            {
                "latitude": latitude,
                "longitude": longitude,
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


def get_notices():
    results = []
    today = datetime.now(timezone(timedelta(hours=8))).date()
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
                or (city == "台北市" and not path.endswith("news_content.aspx"))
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


def main():
    data = {
        "updatedAt": datetime.now(timezone(timedelta(hours=8))).isoformat(timespec="seconds"),
        "weatherSource": "Open-Meteo",
        "weather": get_weather(),
        "notices": get_notices(),
    }
    OUTPUT.parent.mkdir(exist_ok=True)
    OUTPUT.write_text(json.dumps(data, ensure_ascii=False, indent=2) + "\n", encoding="utf-8")
    print(f"已更新 {OUTPUT.name}：{len(data['weather'])} 個地點預報、{len(data['notices'])} 則官方公告")


if __name__ == "__main__":
    main()
