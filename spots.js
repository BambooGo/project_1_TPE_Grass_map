// 景點資料。新增或修改景點只要改這個檔案（英文在 spots.en.js，用同一個 id）。
// transit：metro＝車站步行可到、bus＝公車／轉乘、drive＝開車／騎車（這時 station 寫停車資訊）；note 是要特別注意的事，可以不寫。
// far：離同城市其他地點太遠的景點寫 far:'往哪裡'。城市地圖不會為它拉大範圍，只在地圖邊緣用箭頭標示方向；清單和全臺總覽照常顯示。
// lat／lng 請用公園裡面的點（導航會帶到這裡）；label 是地圖上名稱放在標記的哪一邊（left 或 right）；
// district 是所在行政區，用來對應中央氣象署的鄉鎮預報。
// 城市清單：畫面上方的城市按鈕照這個順序排；areas 對應景點的 area。
const regions = [
  {id:'taipei', title:'臺北', areas:['臺北']},
  {id:'newtaipei', title:'新北', areas:['新北']},
  {id:'taoyuan', title:'桃園', areas:['桃園']},
  {id:'taichung', title:'臺中', areas:['臺中']},
  {id:'tainan', title:'臺南', areas:['臺南']},
  {id:'kaohsiung', title:'高雄', areas:['高雄']}
];

const spots = [
  // 臺北、新北
  {id:'daan',name:'大安森林公園',area:'臺北',district:'大安區',transit:'metro',walk:'步行約 5 分鐘',lat:25.0298,lng:121.5354,label:'right',tag:'經典首選',desc:'大片平坦草地、樹蔭與洗手間齊全；適合第一次約會、朋友聚餐。',station:'大安森林公園站 3–5 號出口'},
  {id:'dahu',name:'大湖公園／大溝溪',area:'臺北',district:'內湖區',transit:'metro',walk:'步行約 10 分鐘',lat:25.0810,lng:121.6047,label:'right',tag:'山水景色',desc:'湖畔與平緩草地相鄰，野餐後可沿溪散步；視野比市中心更開闊。',station:'大湖公園站 1 號出口'},
  {id:'dajia',name:'大佳河濱公園',area:'臺北',district:'中山區',transit:'bus',walk:'轉乘紅 34',lat:25.0748,lng:121.5390,label:'left',tag:'河畔大草原',desc:'河濱視野寬、草地尺度大；適合多人、親子與帶球類一起來。',station:'圓山站轉紅 34 至八號水門'},
  {id:'huazhong',name:'華中河濱公園',area:'臺北',district:'萬華區',transit:'bus',walk:'公車／步行',lat:25.0170,lng:121.4925,label:'left',tag:'超寬草地',desc:'大片開闊河濱綠地，適合放風箏、團體野餐與看夕陽。',station:'鄰近華中河濱公園站'},
  {id:'yingfeng',name:'迎風河濱公園',area:'臺北',district:'松山區',transit:'bus',walk:'步行約 12 分鐘',lat:25.0735,lng:121.5547,label:'right',tag:'夕陽推薦',desc:'河濱草地與自行車道相連，午後風感舒服，適合簡單鋪墊吃點心。',station:'松山機場站轉公車'},
  {id:'qingnian',name:'青年公園',area:'臺北',district:'萬華區',transit:'bus',walk:'公車直達',lat:25.0227,lng:121.5067,label:'right',tag:'親子友善',desc:'市區內的大型公園，草地、遊具、球場與遮蔭選擇多。',station:'青年公園站／國興路口'},
  {id:'fudekeng',name:'福德坑環保復育公園',area:'臺北',district:'文山區',transit:'drive',walk:'停車場步行約 2 分鐘',lat:25.00691,lng:121.59167,label:'right',tag:'山丘大草坡',desc:'掩埋場復育成的開闊草坡，可以野餐放風箏，假日有免費滑草；幾乎沒有遮蔭。',station:'園區內免費停車場，就在滑草場旁',note:'週一休園；傍晚約 19:00 關門後車子出不來（時間來自網友評論，出發前請確認）。公車小12 一天只有 4 班。'},
  {id:'shanshuilu',name:'山水綠生態公園',area:'臺北',district:'南港區',transit:'drive',walk:'停車場步行約 3 分鐘',lat:25.0273,lng:121.6240,label:'left',tag:'山景大草坪',desc:'南港最大的綠地，大草皮可以鋪墊搭小帳，旁邊有沙坑和溜索；樹不高，正午很曬。',station:'園區內大型免費停車場，汽機車都有格位；假日午後常滿',note:'週一休園。公車 679 到門口，約一小時一班。'},
  {id:'metropolitan',name:'新北大都會公園',area:'新北',district:'三重區',transit:'metro',walk:'步行約 3 分鐘',lat:25.0575,lng:121.4786,label:'left',tag:'最大尺度',desc:'遼闊河濱綠地與大型遊戲場，從捷運站就能直接走進草地。',station:'捷運三重站／機捷 A2'},
  {id:'erchong',name:'二重疏洪道',area:'新北',district:'三重區',transit:'metro',walk:'步行約 8 分鐘',lat:25.0700,lng:121.4619,label:'left',tag:'開闊放風',desc:'草地與自行車道延伸很長，適合想避開人潮、慢慢坐一下午。',station:'菜寮站轉公車至疏洪道'},
  {id:'shisanhang',name:'十三行文化公園',area:'新北',district:'八里區',transit:'bus',walk:'下車步行約 5 分鐘',lat:25.1648,lng:121.4137,label:'right',tag:'河口大草坡',desc:'淡水河口旁的大草皮，可以野餐放風箏，還有滑草坡和長溜滑梯；高處風大。',station:'捷運關渡站轉紅 13 至十三行文化公園站，約 30–45 分鐘一班',note:'開車可停八里文化公園停車場，假日小型車每小時約 20 元。'},
  {id:'guangxing',name:'新店廣興河濱公園',area:'新北',district:'新店區',transit:'drive',walk:'停車處步行約 2 分鐘',lat:24.91348,lng:121.5375,label:'left',tag:'湖畔落羽松',desc:'濛濛湖畔的平坦草皮配落羽松，可以野餐賞鳥；草地不算大，小黑蚊多。',station:'公園入口旁免費停車空地，汽機車都可以停',note:'可以帶寵物。公車 849 下車後還要走 15 分鐘以上。'},
  {id:'yuanwangkeng',name:'遠望坑親水公園',area:'新北',district:'貢寮區',transit:'drive',far:'往貢寮',walk:'停車格步行約 5 分鐘',lat:25.00386,lng:121.92866,label:'left',tag:'溪畔梯田草地',desc:'草嶺古道口的溪畔草地，可以野餐、踩水、看梯田；草地不大，遮蔭少，溪石有青苔容易滑。',station:'過公園入口再往前約 300 公尺、草嶺古道北口旁有免費停車格；車位不多',note:'在貢寮，離新北其他地點很遠。可以野餐、不能露營。搭車要從福隆車站轉 F823 或 F831，一天只有 4–5 班。'},
  // 桃園
  {id:'qingtang',name:'青塘園',area:'桃園',district:'中壢區',transit:'metro',walk:'步行約 8 分鐘',lat:25.0051,lng:121.2056,label:'left',tag:'湖畔草坪',desc:'環湖步道旁有幾片平緩草地，看得到景觀橋和捷運，假日常見親子鋪墊野餐。',station:'機捷 A19 桃園體育園區站'},
  {id:'hengshan',name:'橫山書法公園',area:'桃園',district:'大園區',transit:'metro',walk:'步行約 8 分鐘',lat:25.0214,lng:121.2183,label:'right',tag:'墨池水岸',desc:'埤塘四周是環湖步道和帶狀草坪，草地不算大片，適合小家庭鋪墊看水景。',station:'機捷 A17 領航站 1 號出口'},
  {id:'guangming',name:'光明公園',area:'桃園',district:'中壢區',transit:'metro',walk:'步行約 13 分鐘',lat:24.9636,lng:121.2160,label:'right',tag:'市區大草坪',desc:'公園中央有一塊完整平坦的大草坪，旁邊是遊戲場和球場，適合帶小孩野餐。',station:'機捷 A22 老街溪站，往中壢觀光夜市方向'},
  {id:'yangming',name:'陽明運動公園',area:'桃園',district:'桃園區',transit:'metro',walk:'步行約 14 分鐘',lat:24.9820,lng:121.3090,label:'right',tag:'老樹草坪',desc:'老公園翻新後保留中央草坪和大樹樹蔭，旁有遊戲場和水池，適合親子野餐。',station:'臺鐵桃園車站後站，往介壽路方向'},
  {id:'fenghe',name:'風禾公園',area:'桃園',district:'桃園區',transit:'bus',walk:'轉乘 T101',lat:25.0017,lng:121.2910,label:'right',tag:'萬坪草地',desc:'中路特區的大公園，中央是開闊平坦的草地，可踢球野餐，樹蔭少要自備遮陽；公車約 30 分鐘一班。',station:'桃園車站走到「桃園77藝文町」搭 T101 至風禾公園站'},
  {id:'bade',name:'八德埤塘自然生態公園',area:'桃園',district:'八德區',transit:'bus',walk:'公車直達',lat:24.9438,lng:121.3114,label:'right',tag:'埤塘草坪',desc:'埤塘西側有一塊平坦大草坪，四周樹多有蔭，常見家庭野餐搭小帳；公車一天 14 班，車程偏長。',station:'桃園車站（復興中正路口）搭 130 路至生態公園站'},
  {id:'hutoushan',name:'虎頭山環保公園',area:'桃園',district:'桃園區',transit:'drive',walk:'停車場步行約 2 分鐘',lat:25.01175,lng:121.32841,label:'right',tag:'山頂夜景草坡',desc:'市區制高點的山頂草地，適合傍晚野餐、接著看夜景。',station:'公園旁附設停車場，汽機車都可以停；汽車至少前 2 小時免費',note:'虎頭山風景區分區施工中，出發前請查公告。公車只有 213，約一小時一班。'},
  {id:'sankeng',name:'三坑自然生態公園',area:'桃園',district:'龍潭區',transit:'drive',walk:'停車場步行約 2 分鐘',lat:24.83883,lng:121.25707,label:'right',tag:'湖畔樹蔭草地',desc:'生態湖畔的樹蔭草地和可以踩水的圳溝，適合帶小孩野餐玩水；草地分散，屬中型。',station:'入口免費大停車場；假日人多，建議早點到',note:'禁止游泳。'},
  {id:'shimenlawn',name:'石門大草坪',area:'桃園',district:'龍潭區',transit:'drive',walk:'停車處步行約 3 分鐘',lat:24.83542,lng:121.2427,label:'left',tag:'平坦風箏草原',desc:'十一份旁一整片平坦的大草地，假日常見野餐和放風箏。',station:'草坪旁有小停車場，隔壁十一份觀光文化園區也有停車場；收費請現場確認',note:'也有桃園客運 5050（中壢－石門水庫）到「石管局」站，班次請先查。'},
  {id:'nanyuan',name:'石門水庫南苑生態公園',area:'桃園',district:'龍潭區',transit:'drive',walk:'停車場步行約 5 分鐘',lat:24.81694,lng:121.25053,label:'right',tag:'水庫旁大草坪',desc:'水庫壩區旁一整片開闊的緩坡草地，適合親子鋪墊野餐、讓小孩盡情跑。',station:'南苑停車場；入園按車收費：小客車 120 元、機車 50 元，停車不另收',note:'園區門夜間關閉；收費時段官方寫 08:00 起，到 17:00 或 18:00。'},
  // 臺中
  {id:'wenxin',name:'文心森林公園',area:'臺中',district:'南屯區',transit:'metro',walk:'步行約 3 分鐘',lat:24.1453,lng:120.6453,label:'right',tag:'劇場旁草坪',desc:'圓滿戶外劇場外圍的平坦草坪，樹蔭多、出站就到，適合第一次帶野餐墊出門的人。',station:'捷運文心森林公園站，出站就在公園內'},
  {id:'nanxing',name:'南興公園',area:'臺中',district:'北屯區',transit:'metro',walk:'步行約 6 分鐘',lat:24.1792,lng:120.7077,label:'right',tag:'落羽松草地',desc:'重劃區裡的長條形草地，有滯洪池和兩排落羽松，空間寬、不擁擠，適合親子。',station:'捷運舊社站（臺鐵松竹站也可以）'},
  {id:'fengle',name:'豐樂雕塑公園',area:'臺中',district:'南屯區',transit:'metro',walk:'步行約 8 分鐘',lat:24.1308,lng:120.6427,label:'right',tag:'湖畔雕塑草地',desc:'湖邊草地上散置雕塑作品，草皮維護得好，但被湖和步道分成幾塊，適合小團體。',station:'捷運豐樂公園站'},
  {id:'civic',name:'市民廣場',area:'臺中',district:'西區',transit:'bus',walk:'轉乘 27 路',lat:24.1499,lng:120.6637,label:'right',tag:'市中心大草皮',desc:'草悟道旁一整片開闊平坦的草皮，假日常見野餐和遛小孩、遛狗，附近買食物方便。',station:'臺中火車站轉 27 路至草悟道（市民廣場）站'},
  {id:'tccentral',name:'臺中中央公園',area:'臺中',district:'西屯區',transit:'bus',walk:'轉乘 54 路',lat:24.1800,lng:120.6545,label:'right',tag:'舊機場大公園',desc:'水湳機場舊址改成的長條形大公園，草地多又寬，適合想走走再找地方坐的人；公車假日班次少。',station:'捷運文心中清站轉 54 路至中央公園站'},
  {id:'tcmetro',name:'臺中都會公園',area:'臺中',district:'西屯區',transit:'bus',walk:'轉乘 324 路',lat:24.2077,lng:120.5969,label:'right',tag:'大肚山大草皮',desc:'大肚山上的大型公園，草皮平整開闊，可以野餐放風箏；公車班次不密，先查好回程時間。',station:'捷運市政府站轉 324 路至臺中都會公園站'},
  {id:'houli',name:'后里環保公園',area:'臺中',district:'后里區',transit:'drive',walk:'北側停車場步行約 3 分鐘',lat:24.28717,lng:120.70683,label:'right',tag:'花田旁大草原',desc:'掩埋場改建的三公頃大草原加上季節花海，適合親子野餐放風箏；有寵物專區。',station:'北側停車場 49 格、南側遊客中心停車場 66 格；花季容易滿',note:'花田不能踩進去。離后里火車站約 2 公里。'},
  // 臺南
  {id:'tnmetro',name:'臺南都會公園',area:'臺南',district:'仁德區',transit:'metro',walk:'步行約 10 分鐘',lat:22.9345,lng:120.2250,label:'right',tag:'博物館草原',desc:'奇美博物館旁的大片平坦草坪，視野開闊、樹蔭較少，適合親子和多人鋪墊野餐。',station:'臺鐵保安車站'},
  {id:'ncku',name:'成功大學榕園',area:'臺南',district:'東區',transit:'metro',walk:'步行約 8 分鐘',lat:23.0003,lng:120.2162,label:'right',tag:'老榕樹草坪',desc:'百年老榕樹圍繞的校園草坪，樹蔭大、離車站近，適合小團體輕鬆坐一下午。',station:'臺鐵臺南車站 2 號出口'},
  {id:'moniang',name:'林默娘公園',area:'臺南',district:'安平區',transit:'bus',walk:'轉乘 19 路',lat:22.9934,lng:120.1569,label:'right',tag:'港邊大草坪',desc:'安平港邊的開闊草坪，風大少遮蔭，常有人放風箏，適合傍晚野餐看夕陽；公車離峰班次少。',station:'臺南火車站（成功路）搭 19 路至林默娘公園站'},
  {id:'shuipingwen',name:'水萍塭公園',area:'臺南',district:'南區',transit:'bus',walk:'轉乘 19 路',lat:22.9865,lng:120.1933,label:'right',tag:'親子大草皮',desc:'市區內的大型公園，草地旁有沙坑和遊戲場，樹蔭不多，適合親子傍晚來。',station:'臺南火車站（成功路）搭 19 路至水萍塭公園站'},
  {id:'barclay',name:'巴克禮紀念公園',area:'臺南',district:'東區',transit:'bus',walk:'轉乘 103 路',lat:22.9717,lng:120.2225,label:'right',tag:'落羽松湖畔',desc:'落羽松和湖畔之間的草地，後段有較大草坪，偏自然野趣，適合喜歡安靜的人。',station:'臺南火車站（中山路）搭 103 路至文化中心站'},
  {id:'nmth',name:'臺灣歷史公園',area:'臺南',district:'安南區',transit:'bus',walk:'下車後步行',lat:23.0587,lng:120.2338,label:'left',tag:'博物館大草皮',desc:'國立臺灣歷史博物館外約二十公頃的湖景公園，大草皮可以野餐放風箏；遮蔭處很快被占滿。',station:'臺南火車站搭 18 或 105 路至和順轉運站，班次請先查',note:'開車可停館方停車場：小客車每次 50 元、機車免費。博物館週一休館。'},
  {id:'yingxi',name:'南科迎曦湖',area:'臺南',district:'新市區',transit:'drive',walk:'停車場步行約 3 分鐘',lat:23.0845,lng:120.2838,label:'right',tag:'科學園區湖畔',desc:'滯洪湖畔的大片草地加環湖步道，人少、免費；幾乎沒有遮蔭，建議傍晚去。',station:'湖的南、北兩側各有免費停車場'},
  {id:'hutoupi',name:'虎頭埤風景區',area:'臺南',district:'新化區',transit:'drive',walk:'園外停車場步行約 15 分鐘',lat:23.02983,lng:120.34095,label:'left',tag:'湖畔野餐烤肉',desc:'環湖草地和地景公園，可以野餐、烤肉、露營，適合親子和多人聚會。',station:'入口外有免費停車場；也可以付費把車開進園內',note:'要門票（官網列全票 100 元、市民 80 元），票價和開放時間請以官網為準。'},
  // 高雄
  {id:'weiwuying',name:'衛武營都會公園',area:'高雄',district:'鳳山區',transit:'metro',walk:'步行約 5 分鐘',lat:22.6198,lng:120.3396,label:'right',tag:'營區大草坪',desc:'舊營區改建的大公園，中央草坪寬闊、老榕樹多，找得到樹蔭，適合家庭和朋友聚會。',station:'捷運橘線衛武營站 6 號出口'},
  {id:'aozidi',name:'凹子底森林公園',area:'高雄',district:'鼓山區',transit:'metro',walk:'步行約 5 分鐘',lat:22.6597,lng:120.2984,label:'right',tag:'市區森林草地',desc:'市區裡約十公頃的森林公園，有草地、水池和落羽松，樹蔭不少，適合帶小孩散步野餐。',station:'捷運紅線凹子底站 4 號出口'},
  {id:'khmetro',name:'高雄都會公園',area:'高雄',district:'楠梓區',transit:'metro',walk:'步行約 10 分鐘',lat:22.7331,lng:120.3158,label:'right',tag:'綠色大草原',desc:'九十五公頃的大型公園，園內有綠色大草原，空間寬，適合帶小孩來跑跳一整個下午；園內沒有賣吃的。',station:'捷運紅線都會公園站 4 號出口'},
  {id:'kmfa',name:'高美館園區',area:'高雄',district:'鼓山區',transit:'metro',walk:'步行約 5 分鐘',lat:22.6565,lng:120.2868,label:'left',tag:'湖畔藝術草地',desc:'美術館外圍的湖畔綠地（內惟埤文化園區），草地上有雕塑和大樹，樹蔭多，適合想安靜坐一下午的人。',station:'輕軌美術館站（C21）'},
  {id:'cijin',name:'旗津海岸公園',area:'高雄',district:'旗津區',transit:'bus',walk:'渡輪後步行約 15 分鐘',lat:22.6018,lng:120.2738,label:'left',tag:'海邊草地',desc:'沿著沙灘的長條形公園，有草地和步道，海風大，適合傍晚來看夕陽放風箏。',station:'捷運哈瑪星站走到鼓山輪渡站搭渡輪'},
  {id:'guoling',name:'高雄果嶺自然公園',area:'高雄',district:'鳥松區',transit:'bus',walk:'下車後還要步行',lat:22.6630,lng:120.3386,label:'right',tag:'果嶺草原',desc:'高爾夫球場改成的七十公頃公園，草坡開闊但略有起伏；週二休園、傍晚六點關門、不能帶寵物。',station:'捷運衛武營站轉 70 或黃2 至澄清湖'},
  {id:'oldbridge',name:'舊鐵橋濕地教育園區',area:'高雄',district:'大樹區',transit:'drive',walk:'停車場步行約 5 分鐘',lat:22.66,lng:120.4285,label:'left',tag:'鐵橋下大草原',desc:'高屏溪畔近百公頃的濕地大草原，草皮好、人又少，適合親子野餐和看火車。',station:'園區北端的舊鐵橋濕地停車場，免費；辦活動時可能不開放',note:'鐵橋旁禁止放風箏。也可以搭臺鐵到九曲堂站，步行約 15–20 分鐘。'}
];
