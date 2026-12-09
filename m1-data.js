// ============================================================
// M1 資料定義：55 件零件、組裝接口、說明書步驟
// 供 main-m1.js 讀取
// ============================================================

// ---------- 55 件零件定義（對照規格 §10.1）----------
const PARTS_M1 = [
  // A 板：頭部（6 件）
  // 排版：均匀网格＋全部平放(y=0.04)＋澆口同平面(向左 0.3、y=0.05)
  { id:'A1', name:'頭部外壳',      board:'A', group:'head',      make:'head',      color:0xb9c6d4, size:[0.42,0.4,0.44], pos:[-0.62,0.04,-0.45], gate:[-0.92,0.05,-0.45] },
  { id:'A2', name:'面部面具',      board:'A', group:'head',      make:'face',      color:0xf2f2f2, size:[0.3,0.16,0.1], pos:[0,0.04,-0.45], gate:[-0.3,0.05,-0.45] },
  { id:'A3', name:'火神砲左',      board:'A', group:'head',      make:'vulcan',    color:0x666a70, size:[0.08,0.08,0.16], pos:[0.62,0.04,-0.45], gate:[0.32,0.05,-0.45] },
  { id:'A4', name:'火神砲右',      board:'A', group:'head',      make:'vulcan',    color:0x666a70, size:[0.08,0.08,0.16], pos:[0,0.04,0.45], gate:[-0.3,0.05,0.45] },
  { id:'A5', name:'V型天線',      board:'A', group:'head',      make:'antenna',   color:0xf5d33c, size:[0.05,0.34,0.05], pos:[0.62,0.04,0.45], gate:[0.32,0.05,0.45] },
  { id:'A6', name:'颈部关节',      board:'A', group:'head',      make:'neck',      color:0x93a3b3, size:[0.12,0.12,0.12], pos:[-0.62,0.04,0.45], gate:[-0.92,0.05,0.45] },
  // B 板：軀幹（11 件）
  // 排版：均匀网格＋全部平放(y=0.04)＋澆口同平面(向左 0.3、y=0.05)
  { id:'B1', name:'胸甲左',        board:'B', group:'torso',     make:'chestL',    color:0x3f6fb5, size:[0.35,0.45,0.3], pos:[-0.93,0.04,-0.78], gate:[-1.23,0.05,-0.78] },
  { id:'B2', name:'胸甲右',        board:'B', group:'torso',     make:'chestR',    color:0x3f6fb5, size:[0.35,0.45,0.3], pos:[-0.31,0.04,-0.78], gate:[-0.61,0.05,-0.78] },
  { id:'B3', name:'驾驶舱块',      board:'B', group:'torso',     make:'cockpit',   color:0xf5d33c, size:[0.25,0.2,0.25], pos:[0.93,0.04,-0.78], gate:[0.63,0.05,-0.78] },
  { id:'B4', name:'背包主体',      board:'B', group:'torso',     make:'backpack',  color:0xb9c6d4, size:[0.5,0.4,0.2], pos:[0.31,0.04,-0.78], gate:[0.01,0.05,-0.78] },
  { id:'B5', name:'推进喷口左',    board:'B', group:'torso',     make:'thruster',  color:0x666a70, size:[0.1,0.15,0.1], pos:[0.31,0.04,0], gate:[0.01,0.05,0] },
  { id:'B6', name:'推进喷口右',    board:'B', group:'torso',     make:'thruster',  color:0x666a70, size:[0.1,0.15,0.1], pos:[0.93,0.04,0], gate:[0.63,0.05,0] },
  { id:'B7', name:'前裙甲',        board:'B', group:'torso',     make:'skirtF',    color:0xb9c6d4, size:[0.4,0.25,0.08], pos:[-0.93,0.04,0], gate:[-1.23,0.05,0] },
  { id:'B8', name:'侧裙甲左',      board:'B', group:'torso',     make:'skirtL',    color:0xb9c6d4, size:[0.08,0.3,0.25], pos:[-0.31,0.04,0], gate:[-0.61,0.05,0] },
  { id:'B9', name:'侧裙甲右',      board:'B', group:'torso',     make:'skirtR',    color:0xb9c6d4, size:[0.08,0.3,0.25], pos:[0.62,0.04,0.78], gate:[0.32,0.05,0.78] },
  { id:'B10', name:'后裙甲上',      board:'B', group:'torso',     make:'skirtB1',   color:0xb9c6d4, size:[0.35,0.2,0.08], pos:[-0.62,0.04,0.78], gate:[-0.92,0.05,0.78] },
  { id:'B11', name:'后裙甲下',      board:'B', group:'torso',     make:'skirtB2',   color:0xb9c6d4, size:[0.3,0.25,0.08], pos:[0,0.04,0.78], gate:[-0.3,0.05,0.78] },
  // C 板：左臂（7 件）
  // 排版：均匀网格＋全部平放(y=0.04)＋澆口同平面(向左 0.3、y=0.05)
  { id:'C1', name:'肩甲左',        board:'C', group:'armL',      make:'shoulder',  color:0x3f6fb5, size:[0.66,0.16,0.5], pos:[-0.93,0.04,-0.45], gate:[-1.23,0.05,-0.45] },
  { id:'C2', name:'上臂左',        board:'C', group:'armL',      make:'upperarm',  color:0xb9c6d4, size:[0.18,0.35,0.18], pos:[-0.31,0.04,-0.45], gate:[-0.61,0.05,-0.45] },
  { id:'C3', name:'肘关节左',      board:'C', group:'armL',      make:'elbow',     color:0x93a3b3, size:[0.14,0.14,0.14], pos:[0.93,0.04,-0.45], gate:[0.63,0.05,-0.45] },
  { id:'C4', name:'前臂左',        board:'C', group:'armL',      make:'forearm',   color:0xb9c6d4, size:[0.16,0.4,0.16], pos:[0.31,0.04,-0.45], gate:[0.01,0.05,-0.45] },
  { id:'C5', name:'打开手左',      board:'C', group:'armL',      make:'handOpen',  color:0xb9c6d4, size:[0.12,0.18,0.1], pos:[0.62,0.04,0.45], gate:[0.32,0.05,0.45] },
  { id:'C6', name:'握拳手左',      board:'C', group:'armL',      make:'handFist',  color:0xb9c6d4, size:[0.14,0.14,0.12], pos:[-0.62,0.04,0.45], gate:[-0.92,0.05,0.45] },
  { id:'C7', name:'持枪手左',      board:'C', group:'armL',      make:'handGrip',  color:0xb9c6d4, size:[0.12,0.16,0.14], pos:[0,0.04,0.45], gate:[-0.3,0.05,0.45] },
  // D 板：右臂（7 件）
  // 排版：均匀网格＋全部平放(y=0.04)＋澆口同平面(向左 0.3、y=0.05)
  { id:'C8', name:'肩甲右',        board:'D', group:'armR',      make:'shoulder',  color:0x3f6fb5, size:[0.66,0.16,0.5], pos:[-0.93,0.04,-0.45], gate:[-1.23,0.05,-0.45] },
  { id:'C9', name:'上臂右',        board:'D', group:'armR',      make:'upperarm',  color:0xb9c6d4, size:[0.18,0.35,0.18], pos:[-0.31,0.04,-0.45], gate:[-0.61,0.05,-0.45] },
  { id:'C10', name:'肘关节右',      board:'D', group:'armR',      make:'elbow',     color:0x93a3b3, size:[0.14,0.14,0.14], pos:[0.93,0.04,-0.45], gate:[0.63,0.05,-0.45] },
  { id:'C11', name:'前臂右',        board:'D', group:'armR',      make:'forearm',   color:0xb9c6d4, size:[0.16,0.4,0.16], pos:[0.31,0.04,-0.45], gate:[0.01,0.05,-0.45] },
  { id:'C12', name:'打开手右',      board:'D', group:'armR',      make:'handOpen',  color:0xb9c6d4, size:[0.12,0.18,0.1], pos:[0.62,0.04,0.45], gate:[0.32,0.05,0.45] },
  { id:'C13', name:'握拳手右',      board:'D', group:'armR',      make:'handFist',  color:0xb9c6d4, size:[0.14,0.14,0.12], pos:[-0.62,0.04,0.45], gate:[-0.92,0.05,0.45] },
  { id:'C14', name:'持枪手右',      board:'D', group:'armR',      make:'handGrip',  color:0xb9c6d4, size:[0.12,0.16,0.14], pos:[0,0.04,0.45], gate:[-0.3,0.05,0.45] },
  // E 板：腿部（7 件）
  // 排版：均匀网格＋全部平放(y=0.04)＋澆口同平面(向左 0.3、y=0.05)
  { id:'D1', name:'大腿根关节',    board:'E', group:'legL',      make:'hipJoint',  color:0x93a3b3, size:[0.16,0.16,0.16], pos:[0.93,0.04,-0.45], gate:[0.63,0.05,-0.45] },
  { id:'D2', name:'大腿左',        board:'E', group:'legL',      make:'thigh',     color:0xb9c6d4, size:[0.2,0.45,0.2], pos:[0.31,0.04,-0.45], gate:[0.01,0.05,-0.45] },
  { id:'D3', name:'膝盖甲左',      board:'E', group:'legL',      make:'knee',      color:0x3f6fb5, size:[0.22,0.18,0.22], pos:[-0.93,0.04,-0.45], gate:[-1.23,0.05,-0.45] },
  { id:'D4', name:'小腿甲左',      board:'E', group:'legL',      make:'shin',      color:0xb9c6d4, size:[0.22,0.5,0.22], pos:[-0.31,0.04,-0.45], gate:[-0.61,0.05,-0.45] },
  { id:'D5', name:'脚踝左',        board:'E', group:'legL',      make:'ankle',     color:0x93a3b3, size:[0.14,0.12,0.14], pos:[0,0.04,0.45], gate:[-0.3,0.05,0.45] },
  { id:'D6', name:'脚掌左',        board:'E', group:'legL',      make:'foot',      color:0xb9c6d4, size:[0.18,0.1,0.3], pos:[-0.62,0.04,0.45], gate:[-0.92,0.05,0.45] },
  { id:'D7', name:'小腿推进器左',  board:'E', group:'legL',      make:'calfThruster', color:0x666a70, size:[0.08,0.2,0.08], pos:[0.62,0.04,0.45], gate:[0.32,0.05,0.45] },
  // F 板：右腿（6 件，對稱）
  // 排版：均匀网格＋全部平放(y=0.04)＋澆口同平面(向左 0.3、y=0.05)
  { id:'D8', name:'大腿根关节',    board:'F', group:'legR',      make:'hipJoint',  color:0x93a3b3, size:[0.16,0.16,0.16], pos:[0.93,0.04,-0.45], gate:[0.63,0.05,-0.45] },
  { id:'D9', name:'大腿右',        board:'F', group:'legR',      make:'thigh',     color:0xb9c6d4, size:[0.2,0.45,0.2], pos:[0.31,0.04,-0.45], gate:[0.01,0.05,-0.45] },
  { id:'D10', name:'膝盖甲右',      board:'F', group:'legR',      make:'knee',      color:0x3f6fb5, size:[0.22,0.18,0.22], pos:[-0.93,0.04,-0.45], gate:[-1.23,0.05,-0.45] },
  { id:'D11', name:'小腿甲右',      board:'F', group:'legR',      make:'shin',      color:0xb9c6d4, size:[0.22,0.5,0.22], pos:[-0.31,0.04,-0.45], gate:[-0.61,0.05,-0.45] },
  { id:'D12', name:'脚踝右',        board:'F', group:'legR',      make:'ankle',     color:0x93a3b3, size:[0.14,0.12,0.14], pos:[0.31,0.04,0.45], gate:[0.01,0.05,0.45] },
  { id:'D13', name:'脚掌右',        board:'F', group:'legR',      make:'foot',      color:0xb9c6d4, size:[0.18,0.1,0.3], pos:[-0.31,0.04,0.45], gate:[-0.61,0.05,0.45] },
  // G 板：武器（6 件）
  // 排版：均匀网格＋全部平放(y=0.04)＋澆口同平面(向左 0.3、y=0.05)
  { id:'F1', name:'光束步枪',      board:'G', group:'weapon',    make:'rifle',     color:0xb9c6d4, size:[1,0.14,0.16], pos:[-0.62,0.04,-0.45], gate:[-0.92,0.05,-0.45] },
  { id:'F2', name:'步枪瞄准镜',    board:'G', group:'weapon',    make:'scope',     color:0x666a70, size:[0.15,0.1,0.08], pos:[0.62,0.04,-0.45], gate:[0.32,0.05,-0.45] },
  { id:'F3', name:'光束军刀×1',  board:'G', group:'weapon',    make:'saber',     color:0x4af5d3, size:[0.08,0.6,0.08], pos:[0.31,0.04,0.45], gate:[0.01,0.05,0.45] },
  { id:'F4', name:'光束军刀×2',  board:'G', group:'weapon',    make:'saber',     color:0x4af5d3, size:[0.08,0.6,0.08], pos:[0.93,0.04,0.45], gate:[0.63,0.05,0.45] },
  { id:'G1', name:'盾牌',          board:'G', group:'weapon',    make:'shield',    color:0xb9c6d4, size:[0.5,0.7,0.08], pos:[-0.93,0.04,0.45], gate:[-1.23,0.05,0.45] },
  { id:'G2', name:'盾牌绑定架',    board:'G', group:'weapon',    make:'shieldMount', color:0x93a3b3, size:[0.12,0.12,0.15], pos:[-0.31,0.04,0.45], gate:[-0.61,0.05,0.45] },
  // H 板：展示支架＋貼紙（5 件）
  // 排版：均匀网格＋全部平放(y=0.04)＋澆口同平面(向左 0.3、y=0.05)
  { id:'H1', name:'动作支架立杆',  board:'H', group:'display',   make:'stand',     color:0x93a3b3, size:[0.06,0.8,0.06], pos:[0.62,0.04,-0.45], gate:[0.32,0.05,-0.45] },
  { id:'H2', name:'动作支架关节臂',board:'H', group:'display',   make:'standArm',  color:0x93a3b3, size:[0.3,0.08,0.08], pos:[0,0.04,-0.45], gate:[-0.3,0.05,-0.45] },
  { id:'H3', name:'动作支架底座',  board:'H', group:'display',   make:'standBase', color:0x666a70, size:[0.4,0.06,0.4], pos:[-0.62,0.04,-0.45], gate:[-0.92,0.05,-0.45] },
  { id:'H4', name:'马克贴紙紙',    board:'H', group:'decal',     make:'decal',     color:0xff6b6b, size:[0.3,0.01,0.2], pos:[-0.31,0.04,0.45], gate:[-0.61,0.05,0.45] },
  { id:'H5', name:'警示貼紙',      board:'H', group:'decal',     make:'decal',     color:0xffd93d, size:[0.15,0.01,0.1], pos:[0.31,0.04,0.45], gate:[0.01,0.05,0.45] },
];

// ---------- 組裝接口定義（哪些零件可以裝到哪些零件上）----------
// 格式：{ from: '零件ID', to: '目標零件ID', offset: [x,y,z], rot: [rx,ry,rz] }
// offset 是相對於目標零件的位置，rot 是旋轉（弧度）
const ASSEMBLY_LINKS = [
  // 頭部組裝
  { from:'A2', to:'A1', offset:[0,0.16,0.24], rot:[0,0,0] },      // 面具裝到頭上
  { from:'A3', to:'A1', offset:[-0.18,0.30,0.24], rot:[0,0,0] },  // 火神砲左
  { from:'A4', to:'A1', offset:[0.18,0.30,0.24], rot:[0,0,0] },   // 火神砲右
  { from:'A5', to:'A1', offset:[0,0.50,0.10], rot:[0,0,0] },      // V型天線
  { from:'A6', to:'A1', offset:[0,-0.04,0], rot:[0,0,0] },        // 颈部关节
  
  // 軀幹組裝
  { from:'B2', to:'B1', offset:[1.20,0,0], rot:[0,0,0] },         // 右胸甲
  { from:'B3', to:'B1', offset:[0.60,0.20,0], rot:[0,0,0] },      // 驾驶舱
  { from:'B4', to:'B1', offset:[0,0,0.90], rot:[0,0,0] },         // 背包
  { from:'B5', to:'B4', offset:[-0.20,0,0.15], rot:[0,0,0] },     // 喷口左
  { from:'B6', to:'B4', offset:[0.20,0,0.15], rot:[0,0,0] },      // 喷口右
  { from:'B7', to:'B1', offset:[0,-0.20,-0.35], rot:[0,0,0] },    // 前裙甲
  { from:'B8', to:'B1', offset:[-0.35,-0.10,-0.20], rot:[0,0,0] },// 侧裙左
  { from:'B9', to:'B1', offset:[0.35,-0.10,-0.20], rot:[0,0,0] }, // 侧裙右
  { from:'B10',to:'B7', offset:[0,0.25,-0.08], rot:[0,0,0] },     // 后裙上
  { from:'B11',to:'B7', offset:[0,-0.25,-0.08], rot:[0,0,0] },    // 后裙下
  
  // 左臂組裝
  { from:'C2', to:'C1', offset:[0,-0.16,0], rot:[0,0,0] },        // 上臂
  { from:'C3', to:'C2', offset:[0,-0.35,0], rot:[0,0,0] },        // 肘关节
  { from:'C4', to:'C3', offset:[0,-0.20,0], rot:[0,0,0] },        // 前臂
  { from:'C5', to:'C4', offset:[0,-0.40,0], rot:[0,0,0] },        // 打开手（可替換）
  { from:'C6', to:'C4', offset:[0,-0.40,0], rot:[0,0,0] },        // 握拳手（可替換）
  { from:'C7', to:'C4', offset:[0,-0.40,0], rot:[0,0,0] },        // 持枪手（可替換）
  
  // 右臂組裝
  { from:'C9', to:'C8', offset:[0,-0.16,0], rot:[0,0,0] },
  { from:'C10',to:'C9', offset:[0,-0.35,0], rot:[0,0,0] },
  { from:'C11',to:'C10',offset:[0,-0.20,0], rot:[0,0,0] },
  { from:'C12',to:'C11',offset:[0,-0.40,0], rot:[0,0,0] },
  { from:'C13',to:'C11',offset:[0,-0.40,0], rot:[0,0,0] },
  { from:'C14',to:'C11',offset:[0,-0.40,0], rot:[0,0,0] },
  
  // 左腿組裝
  { from:'D2', to:'D1', offset:[0,-0.16,0], rot:[0,0,0] },
  { from:'D3', to:'D2', offset:[0,-0.45,0], rot:[0,0,0] },
  { from:'D4', to:'D3', offset:[0,-0.18,0], rot:[0,0,0] },
  { from:'D5', to:'D4', offset:[0,-0.50,0], rot:[0,0,0] },
  { from:'D6', to:'D5', offset:[0,-0.12,0.05], rot:[0,0,0] },
  { from:'D7', to:'D4', offset:[-0.15,0.17,0.10], rot:[0,0,0] },
  
  // 右腿組裝
  { from:'D9', to:'D8', offset:[0,-0.16,0], rot:[0,0,0] },
  { from:'D10',to:'D9', offset:[0,-0.45,0], rot:[0,0,0] },
  { from:'D11',to:'D10',offset:[0,-0.18,0], rot:[0,0,0] },
  { from:'D12',to:'D11',offset:[0,-0.50,0], rot:[0,0,0] },
  { from:'D13',to:'D12',offset:[0,-0.12,0.05], rot:[0,0,0] },
  
  // 武器組裝
  { from:'F2', to:'F1', offset:[0,0.14,0.08], rot:[0,0,0] },      // 瞄准镜
  { from:'G2', to:'G1', offset:[0,0.20,0.05], rot:[0,0,0] },      // 盾牌架
  
  // 跨組連接（頭→軀幹、臂→軀幹、腿→軀幹）
  { from:'A1', to:'B3', offset:[0,0.40,0], rot:[0,0,0] },         // 頭裝到驾驶舱
  { from:'C1', to:'B1', offset:[-0.85,0.20,0], rot:[0,0,0] },     // 左肩到胸
  { from:'C8', to:'B2', offset:[0.85,0.20,0], rot:[0,0,0] },      // 右肩到胸
  { from:'D1', to:'B7', offset:[-0.35,-0.20,0], rot:[0,0,0] },    // 左腿到前裙
  { from:'D8', to:'B7', offset:[0.35,-0.20,0], rot:[0,0,0] },     // 右腿到前裙
  { from:'B4', to:'B3', offset:[0,0,0.45], rot:[0,0,0] },         // 背包到驾驶舱（替代直接到胸）
  
  // 武器→手/背包（讓武器不是獨立根，可組到持枪手/拳头/背包）
  { from:'F1', to:'C7', offset:[0,-0.10,0.08], rot:[0,0,0] },      // 步槍持於左手
  { from:'F3', to:'C6', offset:[0,-0.06,0], rot:[0,0,0] },         // 军刀握於左拳
  { from:'F4', to:'B4', offset:[0.18,0.12,0.12], rot:[0,0,0] },    // 备用军刀插背包
  { from:'G1', to:'B4', offset:[0,-0.05,0.16], rot:[0,0,0] },      // 盾牌挂背包

  // 展示支架
  { from:'H2', to:'H1', offset:[0,0.40,0], rot:[0,0,0] },
  { from:'H3', to:'H1', offset:[0,-0.40,0], rot:[0,0,0] },
];

// ---------- 說明書步驟（順序僅供參考）----------
const MANUAL_STEPS = [
  { step:1,  title:'骨架組立',   parts:['B3'],                          desc:'先組驾驶舱块作為核心' },
  { step:2,  title:'軀幹外甲',   parts:['B1','B2','B4','B5','B6'],      desc:'安裝胸甲、背包與推進器' },
  { step:3,  title:'裙甲系統',   parts:['B7','B8','B9','B10','B11'],    desc:'安裝前后裙甲' },
  { step:4,  title:'头部組裝',   parts:['A1','A2','A3','A4','A5','A6'], desc:'頭部零件組合後連到驾驶舱' },
  { step:5,  title:'左臂組裝',   parts:['C1','C2','C3','C4','C5'],      desc:'肩→上臂→肘→前臂→手（手型可選）' },
  { step:6,  title:'右臂組裝',   parts:['C8','C9','C10','C11','C12'],   desc:'同上，右臂' },
  { step:7,  title:'左腿組裝',   parts:['D1','D2','D3','D4','D5','D6','D7'], desc:'髋→大腿→膝→小腿→踝→腳' },
  { step:8,  title:'右腿組裝',   parts:['D8','D9','D10','D11','D12','D13'], desc:'同上，右腿' },
  { step:9,  title:'四肢連接',   parts:['C1','C8','D1','D8'],           desc:'將四肢連到軀幹' },
  { step:10, title:'武器與配件', parts:['F1','F2','F3','F4','G1','G2'], desc:'組裝步槍、军刀、盾牌' },
  { step:11, title:'展示支架',   parts:['H1','H2','H3'],                desc:'（可选）組裝动作支架' },
  { step:12, title:'貼紙装饰',   parts:['H4','H5'],                     desc:'（可选）贴MARK与警示貼紙' },
];

// ---------- 流道板分組（哪 8 片板、每板哪些零件）----------
const BOARDS = [
  { id:'A', parts:['A1','A2','A3','A4','A5','A6'],           label:'頭部板' },
  { id:'B', parts:['B1','B2','B3','B4','B5','B6','B7','B8','B9','B10','B11'], label:'軀幹板' },
  { id:'C', parts:['C1','C2','C3','C4','C5','C6','C7'],      label:'左臂板' },
  { id:'D', parts:['C8','C9','C10','C11','C12','C13','C14'], label:'右臂板' },
  { id:'E', parts:['D1','D2','D3','D4','D5','D6','D7'],      label:'左腿板' },
  { id:'F', parts:['D8','D9','D10','D11','D12','D13'],       label:'右腿板' },
  { id:'G', parts:['F1','F2','F3','F4','G1','G2'],           label:'武器板' },
  { id:'H', parts:['H1','H2','H3','H4','H5'],                label:'支架板' },
];


console.log('M1 資料定義載入完成：', PARTS_M1.length, '件零件、', ASSEMBLY_LINKS.length, '個接口、', MANUAL_STEPS.length, '個步驟、', BOARDS.length, '片流道板');
