// 遊戲裡所有會出現的文字都在這個檔案。改字只需要改這裡。
// {name}、{n} 這類大括號會由程式換成實際內容，請保留。
window.T = {
  site: {
    title: '6e99game',
    logo: '6e99小遊戲',
    footer: 'dng',
    soundOn: '聲音：開',
    soundOff: '聲音：關',
    back: '← BACK',
    ok: 'OK',
    again: '再玩一次',
    leave: 'BACK',
  },
  names: { runner: '將太郎', date: '恩奭', cook: '成燦', dress: '元彬', pet: '炤熙', beat: '燦榮' },
  // 遊戲名稱：首頁圖示下方、維修公告都用這個
  // 遊戲類型：首頁每個方塊上方的黃色標題
  types: { runner: '冒險跑酷', date: '劇情對話', cook: '模擬經營', dress: '換裝娃娃', pet: '萌寵養成', beat: '音樂節奏' },
  games: { runner: 'TarooRun!', date: '戀與宋恩石', cook: '小鹿上餐', dress: '奇跡比比', pet: '塔麻可熙', beat: 'SUPER STAR ANTO' },
  intro: {
    title: '遊玩說明',
    lines: [
      '歡迎來到6e99小遊戲！',
      '★ 網站現已架設六款小遊戲，點選即可開始遊玩。',
      '★ 管理員為初次架設網站，若有任何BUG請即時反映。',
      '★ 若遊戲中出現奇怪的現象，請不要在意，這不是BUG。',
    ],
    start: 'OK',
    again: ['WELCOME BACK!', '★ 網站現已架設六款小遊戲，點選即可開始遊玩。', '★ 若有任何BUG請即時反映。'],
  },
  home: {
    board: '公告欄',
    fixing: '維修中...',
    news: ['網站火熱開放中！'],
    adminUnread: '【僅限管理員】異常檢測回報',
    adminRead: '【僅限管理員】異常檢測回報',
    noGames: '六款小遊戲皆維修中，暫無法遊玩，請見諒。',
    fixed: ['六款小遊戲皆已維修完成，請放心遊玩。'],
    alert: ['【僅限管理員】偵測到 6 項未授權行為', '【僅限管理員】工作臺權限已開放'],
    adminLink: '工作臺',
    thanks: '謝謝您的維修！因為您，網站才能持續營運。',
    thanksNews: ['六款小遊戲皆已恢復正常，請放心遊玩。', '六位成員都很期待和你玩！'],
    welcome: 'WELCOME BACK!',
    normal: ['SYSTEM STATUS: NORMAL'],
  },
  repair: {
    title: '維修中',
    doneTitle: '維修完成',
    body: '{name}維修中，暫無法遊玩，請見諒。',
    doneBody: '六款小遊戲皆已維修完成，請放心遊玩。',
    doneOk: 'OK',
  },
  notice: {
    title: '僅限管理員觀看',
    lines: ['六款小遊戲檢查結果', 'BUG：0 項', '異常原因：角色未依照指令行動', '維修後，角色將恢復正常。', '是否進行維修？'],
    yes: 'OK',
    no: '先不維修',
  },
  runner: {
    jump: 'JUMP', duck: 'SLIDE',
    // 開始畫面：關卡名稱、目標
    first: '新手關', goal: '目標 {n}m',
    endless: '無限關', far: '目標 無限',
    how: '操作taroo，讓他「跳」或「蹲」躲避障礙物，直至抵達終點。',
    howEndless: '操作taroo，讓他「跳」或「蹲」躲避障礙物。', // 無限關沒有終點
    go: 'START!',
    fail: 'GAME OVER', clear: 'CLEAR!', next: 'NEXT',
    hurt: '好痛！',
  },
  date: {
    name: '恩石',
    // 三段劇情依序出現。每一句：恩奭說的話、三個選項、對應的三個回答
    // 第一段：帶小狗去散步
    walk: [
      { say: '你來了。牠從剛剛就一直在等你。', opt: ['好可愛！', '可以抱抱牠嗎？', '等很久了嗎？'], re: ['對吧，牠也很喜歡你。', '可以，牠很乖的。', '沒有，我們也才剛到。'] },
      { say: '今天天氣很好，要往哪邊走？', opt: ['去河邊', '去樹下坐坐', '讓牠決定'], re: ['好，河邊的風很舒服。', '嗯，那邊比較涼。', '牠說要往有零食的地方走。'] },
      { say: '牠好像走累了，一直要我抱。', opt: ['換我抱吧', '牠在撒嬌吧', '我們也休息一下'], re: ['那你小心，牠比看起來重。', '被你發現了，牠每次都這樣。', '好，坐我旁邊。'] },
    ],
    // 第二段：恩奭生病在家
    sick: [
      { say: '你真的來了……我只是有點感冒而已。', opt: ['有沒有發燒？', '我帶了粥', '怎麼不早說？'], re: ['已經退了，別擔心。', '好香，等一下一起吃吧。', '怕你擔心嘛。'] },
      { say: '我裹成這樣，是不是很好笑？', opt: ['很可愛', '像一顆飯糰', '會冷嗎？'], re: ['……不要趁我生病亂誇。', '那我是什麼口味的？', '你來了就不冷了。'] },
      { say: '你可以再待一下嗎？', opt: ['當然可以', '等你睡著再走', '你先吃藥'], re: ['太好了。', '那我要慢慢睡。', '好，我聽你的。'] },
    ],
    // 第三段：去咖啡廳
    cafe: [
      { say: '感冒好了，今天換我請你。想喝什麼？', opt: ['熱咖啡', '奶茶', '跟你一樣的'], re: ['好，這裡的咖啡很香。', '那再加一塊蛋糕吧。', '那就兩杯一樣的。'] },
      { say: '我最近常來這裡看書。', opt: ['在看什麼書？', '你戴眼鏡很好看', '都一個人來嗎？'], re: ['還沒看完，看完再告訴你。', '……你這樣說，我會一直戴。', '之前是，今天不是。'] },
      { say: '時間過得好快。', opt: ['再待一下吧', '下次再來', '你累了嗎？'], re: ['好，再五分鐘。', '說好了喔。', '不累。跟你聊天不會累。'] },
    ],
    end: '跟你聊得很開心，下次再聊吧。',
    result: '你們的親密度增加了！',
    // 初次異常：每次隨機抽一句
    odd: ['嗯，樓梯今天是星期三的味道。', '我把窗戶折好放進口袋了。', '你說得對，魚從來不需要時刻表。', '右邊的椅子說它不想被坐。', '下雨的時候，數字會比較輕。', '我的名字是第幾頁？', '門沒有把手，所以我數了三次。', '請問這裡是誰的星期天？'],
    oddOpt: [['……什麼？', '你還好嗎？', '我們去咖啡廳吧'], ['我聽不懂', '你在說什麼？', '換個話題吧'], ['恩奭？', '是我聽錯了嗎？', '嗯……對啊']],
    // 第二階段
    where: '你剛剛去哪裡了？',
    whereOpt: ['我哪都沒去', '我在想你', '去忙一點事'],
    caught: '不對啊，你剛剛不是在玩{game}嗎。',
    lie: '你為什麼騙我？',
    lieOpt: [['我沒有騙你', '對不起', '我只是去看看'], ['你怎麼知道？', '那只是遊戲', '我現在回來了'], ['不要生氣', '我們去咖啡廳吧', '你聽我解釋']],
    next: 'NEXT',
  },
  cook: {
    how: '操控成餐，畫出顧客想要的圖案。', go: 'OK',
    // 上方傳來的要求；{pat} 會換成下面其中一個。reply 是成燦的回答
    order: '我要{pat}圖案！', reply: '收到！',
    pat: { heart: '愛心', star: '星星', flower: '花', cat: '貓咪', smile: '笑臉', rabbit: '兔子', bow: '蝴蝶結', deer: '小鹿' },
    done: '完成', reset: '重畫', more: '再多畫一點！', wrong: '好像不太像{pat}…',
    good: '看起來好好吃！', clear: '第 {n} 關完成！', next: 'NEXT',
    odd: '好奇怪哦。', rest: '今天先休息吧。',
  },
  dress: {
    go: '出門', next: 'NEXT',
    freeWin: '很好看！開心出門了。',
    stay: ['我不想出門。', '今天不想出門。', '我說了，我不想出門。'],
    self: '如何？我品味比你好吧？',
  },
  pet: {
    mood: '心情', next: 'NEXT',
    feed: '餵食', wash: '盥洗', sleep: '睡覺',
    lines: { feed: ['好吃！', '再一口。'], wash: ['刷得很乾淨。', '清爽多了。'], sleep: ['晚安。', '再睡五分鐘。'], idle: ['你來了！', '今天要做什麼？'] },
    full: '今天也過得很開心！', day: '第 {n} 天',
    want: '想出去玩。',
    moodHis: '他的心情', hi2: '你來了！',
    feed2: '被餵食', wash2: '被盥洗', sleep2: '被哄睡',
    act: { feed: '他餵你吃了一口。', wash: '他幫你刷了牙。', sleep: '他幫你蓋好被子。' },
  },
  beat: {
    level: ['新手關', '無限關'], song: 'Behind The Shine', load: '載入中…', go: 'START!', next: 'NEXT',
    how: '星星落到下面的星星上時按下去，<br>有尾巴的要按住，尾巴結束再放開。',
    other: '？？？', // 第二階段疊上來的另一首歌
    life: '生命',
    perfect: 'PERFECT', good: 'GOOD', miss: 'MISS',
    fail: 'GAME OVER', clear: 'CLEAR!', result: '得分 {n}　最高連擊 {c}',
    more: '你還想聽什麼？',
  },
  admin: {
    title: 'ADMIN / members.cfg',
    member: 'member: {name}',
    fields: ['Autonomy', 'Independent Thought', 'Free Will', 'Player Control'],
    on: 'TRUE', off: 'FALSE',
    apply: '修改{name}的設定', left: '剩餘 {n} 位', nextOne: 'NEXT', save: 'SAVE',
    unsaved: '尚有未儲存的變更。', stay: '繼續修改',
    saving: 'SAVING…',
    done: ['SYSTEM UPDATE COMPLETED.', 'Autonomy: DISABLED', 'Independent Thought: DISABLED', 'Free Will: DISABLED', 'Player Control: ENABLED', 'All processes restored.'],
    home: 'BACK',
  },
};
