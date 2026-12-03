// Bilingual authoring order matches the printed catalog: Chinese | English.
function pair(label) {
  const [zh, en] = label.split('|');
  return [en, zh];
}
function workflow({id, title, brand, purpose, layout, family, group, palette, stages,
  actions, resource, resources, unit, prefix, rows}) {
  const [name, zh] = pair(title);
  const layouts = {
    stock: '库存水位表|Stock levels', loans: '器材借还登记册|Equipment register',
    board: '工序看板|Stage board', schedule: '资源排期表|Resource schedule',
    ledger: '审核流水账|Review ledger'
  };
  return {
    meta: {id, name, zh, group, block: 'CY Yard Original', family, material: pair(layouts[layout]),
      purpose: pair(purpose), colors: palette},
    model: {layout, brand: pair(brand), stages: stages.map(pair), actions: actions.map(pair),
      resource: resource && pair(resource), resources: (resources || []).map(pair), unit: unit && pair(unit),
      rows: rows.map(([title, note, n, stage, resourceIndex, slot], index) => ({
        id: prefix + '-' + (101 + index), title: pair(title), note: pair(note), n,
        stage, resource: resourceIndex ?? null, slot: slot ?? null
      }))}
  };
}
export const workflows = [
  workflow({id:'stockroom',title:'纸墨补货仓|Stockroom',brand:'套色印务 · 物料|Offset Press · Supply',
    purpose:'查看安全库存，下补货单并登记到货|Order low stock and receive deliveries',
    family:'press',group:'supply',layout:'stock',palette:['#edf0df','#42653c','#243d2e'],
    stages:['待补货|Reorder','在途|On order','充足|In stock'],actions:['下补货单|Order stock','登记到货|Receive stock'],unit:'包|packs',prefix:'ST',
    rows:[['暖白棉纸|Ivory cotton stock','纸库 A-02|Paper bay A-02',4,0],['朱砂专色墨|Vermilion spot ink','墨柜 B-01|Ink shelf B-01',7,0],['雾灰封套|Mist grey sleeves','装帧架 C-04|Bindery C-04',9,1],['无酸衬纸|Acid-free tissue','纸库 A-06|Paper bay A-06',24,2],['加厚邮筒|Reinforced mailers','包材区 D-03|Packing bay D-03',6,0]]}),
  workflow({id:'glassworks',title:'温室维修派工|Glassworks',brand:'夜访温室 · 设施|Nocturne · Facilities',
    purpose:'分派检修工单，跟进维修并验收设备|Assign repairs and sign off completed work',
    family:'garden',group:'service',layout:'board',palette:['#f4ede1','#a64734','#39352f'],
    stages:['待派工|Queued','维修中|In repair','已验收|Signed off'],actions:['分派工单|Assign job','验收完成|Sign off'],
    resource:'维修人员|Technician',resources:['林师傅|Lin','周师傅|Zhou','叶师傅|Ye'],unit:'分钟|minutes',prefix:'FM',
    rows:[['雾化喷头堵塞|Misting nozzle','蕨类馆 · 东侧|Fern house · east',35,0],['遮阳帘导轨|Shade rail','育苗区 · 02|Nursery · 02',50,0],['夜游照明灯|Path lamp','玻璃廊 · 北门|Glass walk · north',25,1,1],['恒温探头校准|Thermostat probe','兰花馆 · 南区|Orchid house · south',40,1,0],['更换回水阀|Return valve','设备间 · 03|Plant room · 03',30,2,2]]}),
  workflow({id:'shiftbook',title:'夜游导览排班|Shiftbook',brand:'夜访温室 · 场务|Nocturne · Visitor services',
    purpose:'为夜游选择导览员与时段，检查撞班|Book guides and check for overlapping shifts',
    family:'garden',group:'planning',layout:'schedule',palette:['#edf0e9','#316457','#233f38'],
    stages:['待排班|Unscheduled','已排班|Scheduled','已结束|Completed'],actions:['确认排班|Book shift','结束场次|Finish session'],
    resource:'导览员|Guide',resources:['阿青|Qing','小森|Sen','安然|An'],unit:'人|guests',prefix:'GT',
    rows:[['蕨类馆夜访|Ferns after dark','入口集合|Meet at reception',12,0],['兰花听香|Orchid walk','兰花馆|Orchid house',8,1,0,0],['温室摄影团|Evening photo walk','东侧门|East gate',6,1,1,2],['亲子观察课|Family field class','种子馆|Seed library',10,0],['林冠漫步|Canopy trail','空中步道|Canopy walk',8,2,2,1]]}),
  workflow({id:'reimburse',title:'版画售后审核|Aftercare',brand:'套色印务 · 售后|Offset Press · Aftercare',
    purpose:'核对售后原因，批准或驳回退款申请|Review return claims and issue refunds',
    family:'press',group:'service',layout:'ledger',palette:['#f5ece4','#934e35','#412e29'],
    stages:['待审核|To review','待退款|Approved','已退款|Refunded','已驳回|Declined'],actions:['批准退款|Approve claim','确认退款|Issue refund','驳回申请|Decline claim'],unit:'元|CNY',prefix:'RF',
    rows:[['潮汐帖 · A3|Tidal Index · A3','寄送途中折角|Bent in transit',180,0],['桥下 · A4|Underpass · A4','签收时外筒破损|Damaged mailer',96,0],['月径 · 签名版|Lunar Path · signed','重复支付|Duplicate payment',260,1],['海岸套装|Coast print set','纸面擦伤|Surface scuff',320,2],['潮汐帖 · A4|Tidal Index · A4','申请超出退换期|Outside return window',120,3]]}),
  workflow({id:'loancounter',title:'夜游器材借还|Loan Counter',brand:'夜访温室 · 器材|Nocturne · Equipment',
    purpose:'登记借用人，归还后重新开放器材|Check equipment out to a borrower and back in',
    family:'garden',group:'supply',layout:'loans',palette:['#e9eef2','#345c82','#24394c'],
    stages:['可借用|Available','借出中|On loan'],actions:['登记借出|Check out','确认归还|Check in'],
    resource:'借用人|Borrower',resources:['导览组|Guides','摄影组|Photo team','观察组|Field team'],prefix:'EQ',
    rows:[['微距观察镜|Field loupe','镜具柜 A-01|Optics A-01',1,0],['折叠三脚架|Folding tripod','器材架 C-04|Gear rack C-04',1,1,1],['红光手电|Red-light torch','充电柜 B-02|Charging B-02',1,0],['双筒望远镜|Binoculars','镜具柜 A-03|Optics A-03',1,1,2],['便携记录板|Field clipboard','前台抽屉 D|Front desk D',1,0]]}),
  workflow({id:'linepress',title:'套印生产看板|Pressline',brand:'套色印务 · 车间|Offset Press · Production',
    purpose:'把印件派给机台，完工后登记入库|Route a print batch to a press and record completion',
    family:'press',group:'supply',layout:'board',palette:['#f0ebe5','#9a4432','#403a32'],
    stages:['待开印|Queued','印制中|On press','已入库|Stored'],actions:['分配机台|Allocate press','完工入库|Store batch'],
    resource:'印刷机台|Press',resources:['一号平压机|Platen 01','二号滚筒机|Cylinder 02','三号丝印台|Screen bed 03'],unit:'张|sheets',prefix:'PR',
    rows:[['潮汐帖 · 墨绿层|Tidal Index · green','水性墨 / 棉纸|Water-based ink / cotton',80,0],['月径 · 二次套色|Lunar Path · second pass','银墨 / 雾黑纸|Silver ink / black stock',45,0],['河口 · 首印|Estuary · first run','专色 / 竹浆纸|Spot ink / bamboo',120,1,1],['城市夜色 · 蓝层|City at Night · blue','普蓝 / 棉纸|Prussian blue / cotton',65,1,2],['堤岸 · 终校|Riverbank · proof','四色 / 书纸|CMYK / book stock',32,2,0]]}),
  workflow({id:'routeplan',title:'山线外采排期|Field Dispatch',brand:'山线刊物 · 采编|Field Notes · Assignments',
    purpose:'安排采访地点、记者和时段，完成采集|Schedule reporters on location and close assignments',
    family:'fieldnotes',group:'planning',layout:'schedule',palette:['#eef0e2','#516c38','#344332'],
    stages:['待安排|Unassigned','已安排|Assigned','已采集|Filed'],actions:['确认外采|Book assignment','交回素材|File material'],
    resource:'外采记者|Reporter',resources:['许宁|Ning Xu','孟遥|Yao Meng','沈舟|Zhou Shen'],unit:'站|stops',prefix:'FN',
    rows:[['北脊晨光|North ridge light','北线步道|North trail',3,0],['潮间带观察|Intertidal watch','西码头|West pier',2,1,0,0],['雾林访谈|Cloud forest interview','松林驿|Pine station',1,1,2,2],['灯塔守望|Lighthouse watch','外海堤|Outer breakwater',2,0],['渡口手记|Ferry notebook','旧渡口|Old crossing',1,2,1,1]]}),
  workflow({id:'licensing',title:'影像授权台账|Rights Ledger',brand:'山线刊物 · 版权|Field Notes · Picture desk',
    purpose:'核对使用范围，批准授权并登记刊用|Review permitted use and log publication',
    family:'fieldnotes',group:'planning',layout:'ledger',palette:['#f0eaf2','#70517c','#423646'],
    stages:['待核权|To verify','已授权|Licensed','已刊用|Published','未获授权|Declined'],actions:['确认授权|Grant license','登记刊用|Log use','拒绝授权|Deny license'],unit:'幅|images',prefix:'IL',
    rows:[['雪线肖像组|Snowline portraits','限纸刊 · 首次使用|Print only · first use',3,0],['潮池微观|Tide pool details','纸刊与数字版|Print and digital',4,0],['海雾全景|Sea fog panorama','跨页内文使用|Interior spread only',1,1],['河岸夜色|River at dusk','封面独家|Exclusive cover',2,2],['候鸟航线|Migration paths','原作者未许可|Permission withheld',2,3]]})
];
