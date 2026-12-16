import * as T from 'three';
import {GLTFLoader} from 'three/addons/loaders/GLTFLoader.js';
import {MeshoptDecoder} from 'three/addons/libs/meshopt_decoder.module.js';
import {OrbitControls} from 'three/addons/controls/OrbitControls.js';
const $=id=>document.getElementById(id), stage=$('stage'), info=$('info');
const entry=(name,en,match,desc,color)=>({name,en,match,desc,color});
const systems=[
{name:'운동기관',en:'MUSCULOSKELETAL SYSTEM',files:['skeletal','muscular'],items:[entry('뼈','Bones',(n,f)=>f==='skeletal','뼈는 몸을 지탱하고 몸속의 중요한 기관을 보호합니다. 뼈와 뼈가 만나는 곳에서는 몸을 움직일 수 있습니다.',0xe5d6b7),entry('근육','Muscles',(n,f)=>f==='muscular','근육은 수축하면서 뼈를 당깁니다. 여러 근육이 함께 작용하여 몸을 움직일 수 있습니다.',0xb66b59)]},
{name:'소화기관',en:'DIGESTIVE SYSTEM',files:['organs'],items:[entry('입','Mouth',n=>['tongue','soft-palate'].includes(n)||/^(teeth|palatine-bone)(\.|$)/.test(n),'입에서는 이가 음식물을 잘게 부수고 혀가 음식물을 침과 섞어 줍니다. 모형에서 이와 혀, 입천장의 일부를 돌려 보면 각 부분이 어디에 있는지 살펴볼 수 있습니다.',0xb87969),entry('식도','Esophagus',n=>n==='oesophagus','식도는 입에서 삼킨 음식물이 위로 이동하는 통로입니다. 식도의 근육이 움직여 음식물을 아래로 보냅니다.',0xc68c79),entry('위','Stomach',n=>n==='stomach','식도를 지나온 음식물은 주머니처럼 생긴 위에 도착합니다. 위는 음식물이 들어오면 늘어나 음식물을 잠시 저장할 수 있습니다.\n위에서는 소화액이 나오고 근육이 움직여 음식물과 소화액을 섞어 줍니다. 음식물은 조금씩 작은창자로 이동합니다.',0xc77d65),entry('작은창자','Small intestine',n=>['small-intestine','duodenum'].includes(n),'작은창자에서는 음식물의 소화가 계속 이루어지고 영양소가 흡수됩니다. 남은 찌꺼기는 큰창자로 이동합니다.',0xd3a17c),entry('큰창자','Large intestine',n=>n==='colon','큰창자에서는 남은 음식물 찌꺼기에서 물을 흡수합니다. 남은 찌꺼기는 대변이 됩니다.',0xb57d65),entry('항문','Anus',()=>false,'대변이 몸 밖으로 나가는 곳입니다. 큰창자의 끝부분인 직장 아래에 있습니다. 직장 모형 아래의 짧은 연결과 출구 표시는 위치를 알려 주는 학습용 도식입니다.',0xb57d65)]},
{name:'순환기관',en:'CIRCULATORY SYSTEM',files:['vascular'],items:[entry('심장','Heart',n=>n==='heart','심장은 근육으로 이루어져 있으며 수축과 이완을 반복하여 혈액을 온몸으로 보냅니다.',0xb84c48),entry('혈관','Blood vessels',(n,f)=>f==='vascular'&&!['heart','heart-valves'].includes(n),'혈관은 혈액이 이동하는 통로입니다. 혈액은 산소와 영양소 등을 온몸에 전달합니다.',0xb46c67)]},
{name:'호흡기관',en:'RESPIRATORY SYSTEM',files:['organs'],items:[entry('코','Nose',n=>/^(nasal-bone|nasal-cartilages|inferior-nasal-concha-bone)(\.|$)/.test(n)||n==='vomer','코는 공기가 몸 안으로 들어오는 통로입니다. 공기는 코 안에서 목을 지나 숨관으로 들어갑니다. 이 모형에는 그 길의 벽 전체가 들어 있지는 않습니다.',0xc98d80),entry('숨관','Trachea',n=>n==='trachea','숨관은 공기가 폐 쪽으로 이동하는 통로입니다.',0xc7a18b),entry('숨관가지','Bronchi',n=>n==='bronchi','숨관가지는 숨관에서 갈라져 양쪽 폐로 이어집니다.',0xb68c79),entry('폐','Lungs',n=>n==='lungs','폐에서는 공기 속 산소가 혈액으로 이동하고 혈액 속 이산화 탄소가 공기로 이동합니다.',0xc98d80)]},
{name:'배설기관',en:'URINARY SYSTEM',files:['organs'],items:[entry('콩팥','Kidneys',n=>n.startsWith('kidney.'),'콩팥은 혈액 속 노폐물과 여분의 물 등을 걸러 오줌을 만듭니다.',0xa96b57),entry('오줌관','Ureters',n=>n.startsWith('ureter.'),'오줌관은 콩팥에서 만들어진 오줌을 방광으로 보내는 통로입니다.',0xd0ae8b),entry('방광','Bladder',n=>n==='urinary-bladder','방광은 오줌을 몸 밖으로 내보내기 전까지 잠시 저장합니다.',0xc5a18b)]}];
let renderer;try{renderer=new T.WebGLRenderer({antialias:true,alpha:true})}catch(e){$('status').textContent='이 브라우저에서 WebGL을 사용할 수 없습니다.';throw e}renderer.setPixelRatio(Math.min(devicePixelRatio,1.5));renderer.outputColorSpace=T.SRGBColorSpace;renderer.toneMapping=T.ACESFilmicToneMapping;renderer.toneMappingExposure=1.18;stage.prepend(renderer.domElement);const scene=new T.Scene(),camera=new T.PerspectiveCamera(34,1,.01,20), controls=new OrbitControls(camera,renderer.domElement);controls.enableDamping=true;controls.enablePan=false;controls.minDistance=.06;controls.maxDistance=5;scene.add(new T.HemisphereLight(0xfff6ed,0x8392a1,1.2));for(const [x,y,z,i] of [[2,3,4,2.6],[-3,1,2,.65],[-2,3,-4,1.4]]){let l=new T.DirectionalLight(0xffffff,i);l.position.set(x,y,z);scene.add(l)}
const loader=new GLTFLoader().setMeshoptDecoder(MeshoptDecoder), cache=new Map(), root=new T.Group();scene.add(root);let sys=-1, selected=-1, selectedMesh=null, version=0, meshes=[],anchors=[],goal=null;const v=(x,y,z)=>new T.Vector3(x,y,z);
/* A continuous, non-selectable body reference with a separately modelled smooth
   shorts region. Original pelvis skin is absent from the derived asset. */
const outline=new T.Group();
outline.name='classroom-body-profile';
scene.add(outline);
const homeSkin=new T.MeshStandardMaterial({color:0xd1ac94,roughness:.88,side:T.FrontSide});
homeSkin.onBeforeCompile=shader=>{
 shader.vertexShader='varying vec3 vSchoolBody;\n'+shader.vertexShader.replace('#include <begin_vertex>','#include <begin_vertex>\nvSchoolBody=(modelMatrix*vec4(transformed,1.0)).xyz;');
 shader.fragmentShader='varying vec3 vSchoolBody;\n'+shader.fragmentShader.replace('#include <color_fragment>',`#include <color_fragment>
 // One mirrored pattern across the measured profile, without the old
 // vertical cutoff through each upper arm.
 float x=abs(vSchoolBody.x), y=vSchoolBody.y, z=vSchoolBody.z;
 float hem=y-1.012;
 float cuff=y-(1.230+0.18*(x-.175)+0.08*(z+.04));
 float side=.164-x;
 float collar=1.462+0.056*smoothstep(.027,.085,x)
                   +0.013*(1.0-smoothstep(-.05,.06,z))-y;
 float shirt=min(min(hem,collar),max(side,cuff));
 float edge=max(fwidth(shirt),.0008);
 vec3 fabric=vec3(.104,.250,.284);
 float seams=min(min(hem,collar),mix(1.0,cuff,smoothstep(.168,.191,x)));
 fabric*=mix(.82,1.0,smoothstep(.0015,.0060,seams));
 diffuseColor.rgb=mix(diffuseColor.rgb,fabric,smoothstep(-edge,edge,shirt));`);
};
const homeCloth=new T.MeshStandardMaterial({color:0x55747c,roughness:.95,side:T.FrontSide});
const ghost=new T.MeshBasicMaterial({color:0x86766b,transparent:true,opacity:.17,depthWrite:false,side:T.FrontSide});
function setOutlineMode(){outline.traverse(o=>{if(o.isMesh){o.material=sys<0?(o.userData.cover?homeCloth:homeSkin):ghost;o.renderOrder=sys<0?0:5;}})}
loader.loadAsync('models/classroom-profile.glb').then(({scene:profile})=>{
 profile.traverse(o=>{if(o.isMesh){o.userData.cover=/Covered_waist/i.test(o.name);o.raycast=()=>{};}});
 outline.add(profile);outline.updateMatrixWorld(true);setOutlineMode();if(sys<0)overview();
}).catch(e=>{if(sys<0)$('status').textContent='전신 모형을 불러오지 못했어요. 다시 열어 주세요.';console.warn(e);});
const studyData={"groups":[[["FJ1254","FJ1255","FJ1256","FJ1257","FJ1258","FJ1259","FJ1260","FJ1261","FJ1262","FJ1263","FJ1264","FJ1265","FJ1266","FJ1267","FJ1268","FJ1269","FJ1270","FJ1271","FJ1272","FJ1273","FJ1274","FJ1275","FJ1276","FJ1277","FJ1278","FJ1279","FJ1280","FJ1281","FJ2772","FJ3152","FJ3153","FJ3154","FJ3155","FJ3156","FJ3157","FJ3158","FJ3159","FJ3160","FJ3161","FJ3162","FJ3163","FJ3164","FJ3165","FJ3166","FJ3167","FJ3168","FJ3169","FJ3170","FJ3171","FJ3172","FJ3173","FJ3174","FJ3175","FJ3176","FJ3177","FJ3178","FJ3179","FJ3180","FJ3181","FJ3182","FJ3183","FJ3184","FJ3185","FJ3186","FJ3187","FJ3188","FJ3189","FJ3190","FJ3191","FJ3192","FJ3193","FJ3194","FJ3195","FJ3196","FJ3197","FJ3198","FJ3199","FJ3200","FJ3225","FJ3226","FJ3227","FJ3228","FJ3229","FJ3230","FJ3231","FJ3232","FJ3233","FJ3234","FJ3235","FJ3236","FJ3237","FJ3240","FJ3241","FJ3243","FJ3244","FJ3246","FJ3247","FJ3249","FJ3250","FJ3252","FJ3253","FJ3256","FJ3257","FJ3258","FJ3259","FJ3260","FJ3261","FJ3262","FJ3263","FJ3264","FJ3265","FJ3266","FJ3267","FJ3268","FJ3269","FJ3271","FJ3272","FJ3273","FJ3274","FJ3275","FJ3276","FJ3277","FJ3278","FJ3279","FJ3280","FJ3281","FJ3282","FJ3283","FJ3284","FJ3285","FJ3286","FJ3287","FJ3288","FJ3289","FJ3290","FJ3291","FJ3292","FJ3293","FJ3294","FJ3295","FJ3296","FJ3297","FJ3298","FJ3299","FJ3300","FJ3301","FJ3302","FJ3303","FJ3304","FJ3305","FJ3306","FJ3307","FJ3308","FJ3309","FJ3310","FJ3311","FJ3312","FJ3313","FJ3314","FJ3315","FJ3316","FJ3317","FJ3318","FJ3319","FJ3320","FJ3321","FJ3322","FJ3323","FJ3324","FJ3325","FJ3326","FJ3327","FJ3328","FJ3329","FJ3330","FJ3331","FJ3332","FJ3334","FJ3336","FJ3338","FJ3340","FJ3342","FJ3344","FJ3346","FJ3347","FJ3348","FJ3349","FJ3350","FJ3351","FJ3352","FJ3353","FJ3354","FJ3355","FJ3356","FJ3357","FJ3358","FJ3359","FJ3360","FJ3361","FJ3362","FJ3364","FJ3365","FJ3366","FJ3367","FJ3368","FJ3369","FJ3370","FJ3371","FJ3372","FJ3373","FJ3374","FJ3375","FJ3377","FJ3378","FJ3379","FJ3380","FJ3381","FJ3382","FJ3383","FJ3384","FJ3385","FJ3386","FJ3387","FJ3388","FJ3389","FJ3390","FJ3391","FJ3392","FJ3393","FJ3394","FJ3395"],["FJ1294","FJ1295","FJ1304","FJ1306","FJ1308","FJ1322","FJ1323","FJ1343","FJ1345","FJ1346","FJ1355","FJ1357","FJ1359","FJ1373","FJ1374","FJ1383","FJ1383M","FJ1384","FJ1384M","FJ1385","FJ1385M","FJ1386","FJ1386M","FJ1387","FJ1387M","FJ1388","FJ1388M","FJ1389","FJ1389M","FJ1390","FJ1390M","FJ1391","FJ1391M","FJ1393","FJ1393M","FJ1394","FJ1394M","FJ1395","FJ1395M","FJ1396","FJ1396M","FJ1397","FJ1397M","FJ1398","FJ1398M","FJ1399","FJ1399M","FJ1400","FJ1400M","FJ1401","FJ1401M","FJ1402","FJ1402M","FJ1403","FJ1403M","FJ1404","FJ1404M","FJ1405","FJ1405M","FJ1406","FJ1406M","FJ1407","FJ1407M","FJ1408","FJ1408M","FJ1409","FJ1409M","FJ1410","FJ1410M","FJ1411","FJ1411M","FJ1412","FJ1412M","FJ1413","FJ1413M","FJ1414","FJ1414M","FJ1415","FJ1415M","FJ1416","FJ1416M","FJ1417","FJ1417M","FJ1418","FJ1418M","FJ1419","FJ1419M","FJ1420","FJ1420M","FJ1421","FJ1421M","FJ1422","FJ1422M","FJ1425","FJ1425M","FJ1426","FJ1426M","FJ1427","FJ1427M","FJ1428","FJ1428M","FJ1429","FJ1429M","FJ1430","FJ1430M","FJ1431","FJ1431M","FJ1432","FJ1432M","FJ1433","FJ1433M","FJ1434","FJ1434M","FJ1435","FJ1435M","FJ1436","FJ1436M","FJ1437","FJ1437M","FJ1438","FJ1438M","FJ1439","FJ1439M","FJ1440","FJ1440M","FJ1441","FJ1441M","FJ1442","FJ1442M","FJ1443","FJ1443M","FJ1444","FJ1444M","FJ1445","FJ1445M","FJ1446","FJ1446M","FJ1447","FJ1447M","FJ1449M","FJ1451","FJ1452","FJ1452M","FJ1453M","FJ1454","FJ1455","FJ1456","FJ1456M","FJ1457M","FJ1458M","FJ1459","FJ1459M","FJ1460","FJ1460M","FJ1461","FJ1461M","FJ1462","FJ1462M","FJ1463","FJ1463M","FJ1464","FJ1464M","FJ1465","FJ1466","FJ1466M","FJ1467","FJ1467M","FJ1468","FJ1468M","FJ1469","FJ1469M","FJ1470","FJ1470M","FJ1472","FJ1472M","FJ1473","FJ1473M","FJ1474","FJ1474M","FJ1475","FJ1475M","FJ1477","FJ1477M","FJ1478","FJ1478M","FJ1479","FJ1479M","FJ1480","FJ1480M","FJ1481","FJ1481M","FJ1482","FJ1482M","FJ1483","FJ1483M","FJ1484","FJ1484M","FJ1485","FJ1485M","FJ1486","FJ1486M","FJ1487","FJ1487M","FJ1488","FJ1488M","FJ1489","FJ1489M","FJ1490","FJ1490M","FJ1491","FJ1491M","FJ1492","FJ1492M","FJ1493","FJ1493M","FJ1494","FJ1494M","FJ1495","FJ1495M","FJ1496","FJ1496M","FJ1497","FJ1497M","FJ1498","FJ1498M","FJ1500","FJ1500M","FJ1501","FJ1501M","FJ1502","FJ1502M","FJ1503","FJ1503M","FJ1504","FJ1504M","FJ1505","FJ1505M","FJ1506","FJ1506M","FJ1507","FJ1507M","FJ1508","FJ1508M","FJ1509","FJ1509M","FJ1510","FJ1510M","FJ1511","FJ1511M","FJ1512","FJ1512M","FJ1513","FJ1513M","FJ1514","FJ1514M","FJ1515","FJ1515M","FJ1516","FJ1516M","FJ1518","FJ1518M","FJ1520","FJ1520M","FJ1521","FJ1521M","FJ1522","FJ1522M","FJ1524","FJ1524M","FJ1525","FJ1526","FJ1526M","FJ1527","FJ1527M","FJ1528","FJ1528M","FJ1532","FJ1532M","FJ1533","FJ1533M","FJ1534","FJ1534M","FJ1535","FJ1535M","FJ1536","FJ1536M","FJ1537","FJ1537M","FJ1538","FJ1538M","FJ1539","FJ1539M","FJ1540","FJ1540M","FJ1541","FJ1541M","FJ1542","FJ1542M","FJ1543","FJ1544","FJ1544M","FJ1545","FJ1545M","FJ1546","FJ1546M","FJ1547","FJ1548","FJ1549","FJ1550","FJ1551","FJ1551M","FJ1552","FJ1553","FJ1554","FJ1554M","FJ1555","FJ1556","FJ1557","FJ1558","FJ1559","FJ1561","FJ1562","FJ1563","FJ1564","FJ1565","FJ1566","FJ1567","FJ1568","FJ1569","FJ1570","FJ1571","FJ1572","FJ1573","FJ1574","FJ1575","FJ1576","FJ1577","FJ1580","FJ1581","FJ1582","FJ1583","FJ1584","FJ1585","FJ1586","FJ1587","FJ1588","FJ1589","FJ1590","FJ1591","FJ1592","FJ1593","FJ1594","FJ1595","FJ1596","FJ1597","FJ1598","FJ1599","FJ1600","FJ1601","FJ2547","FJ2549","FJ2550","FJ2551","FJ2738","FJ2739","FJ2740","FJ2741","FJ2742","FJ2743","FJ2745","FJ2746","FJ2747","FJ2748","FJ2750","FJ2751","FJ2752","FJ2753","FJ2754","FJ2755","FJ2757","FJ2758","FJ2759","FJ2760","FJ2762","FJ2774","FJ2778","FJ2780","FJ2781","FJ2782","FJ2783","FJ2784","FJ2788","FJ2791","FJ2796","FJ2798","FJ2799","FJ2800","FJ2801","FJ2802","FJ2806","FJ2809","FJ3131"]],[["FJ2761","FJ1254","FJ1255","FJ1256","FJ1257","FJ1258","FJ1259","FJ1260","FJ1261","FJ1262","FJ1263","FJ1264","FJ1265","FJ1266","FJ1267","FJ1268","FJ1269","FJ1270","FJ1271","FJ1272","FJ1273","FJ1274","FJ1275","FJ1276","FJ1277","FJ1278","FJ1279","FJ1280","FJ1281","FJ3273","FJ3379"],["FJ2563"],["FJ2564"],["FJ2573","FJ2574","FJ2576","FJ2587","FJ2606","FJ2607","FJ2611"],["FJ2566","FJ2567","FJ2568","FJ2569","FJ2570","FJ2572","FJ2599"],[]],[["FJ2417","FJ2418","FJ2419","FJ2420","FJ2421","FJ2422","FJ2423","FJ2424","FJ2425","FJ2426","FJ2427","FJ2428","FJ2429","FJ2430","FJ2431","FJ2432","FJ2433","FJ2434","FJ2435","FJ2436","FJ2437","FJ2438","FJ2439","FJ2631","FJ2632","FJ2633","FJ2641","FJ2643","FJ2646","FJ2649","FJ2655","FJ2656","FJ2667","FJ2670","FJ2671","FJ2692","FJ2714","FJ2723","FJ2724","FJ2727","FJ2737"],["FJ1654","FJ1654M","FJ1655","FJ1656","FJ1657","FJ1657M","FJ1658","FJ1658M","FJ1659","FJ1659M","FJ1660","FJ1660M","FJ1661","FJ1661M","FJ1662","FJ1662M","FJ1664","FJ1666","FJ1666M","FJ1667","FJ1667M","FJ1668","FJ1668M","FJ1671","FJ1671M","FJ1672","FJ1673","FJ1673M","FJ1674","FJ1674M","FJ1675","FJ1675M","FJ1676","FJ1676M","FJ1677","FJ1677M","FJ1679","FJ1679M","FJ1680","FJ1680M","FJ1681","FJ1681M","FJ1682","FJ1682M","FJ1683","FJ1683M","FJ1684","FJ1684M","FJ1685","FJ1685M","FJ1687","FJ1687M","FJ1688","FJ1688M","FJ1689","FJ1689M","FJ1690","FJ1690M","FJ1691","FJ1691M","FJ1692","FJ1692M","FJ1693","FJ1693M","FJ1695","FJ1695M","FJ1696","FJ1696M","FJ1699","FJ1699M","FJ1700","FJ1700M","FJ1712","FJ1712M","FJ1713","FJ1713M","FJ1714","FJ1714M","FJ1716","FJ1716M","FJ1717","FJ1717M","FJ1718","FJ1718M","FJ1719","FJ1720","FJ1720M","FJ1721","FJ1721M","FJ1722","FJ1722M","FJ1723","FJ1723M","FJ1724","FJ1724M","FJ1725","FJ1725M","FJ1726","FJ1726M","FJ1727","FJ1727M","FJ1728","FJ1728M","FJ1729","FJ1729M","FJ1846","FJ1874","FJ1916","FJ1924","FJ1928","FJ1931","FJ1932","FJ1933","FJ1934","FJ1935","FJ1936","FJ1937","FJ1938","FJ1939","FJ1950","FJ1961","FJ1967","FJ1969","FJ1970","FJ1971","FJ1972","FJ1973","FJ1974","FJ1976","FJ1977","FJ1979","FJ2025","FJ2034","FJ2038","FJ2041","FJ2042","FJ2043","FJ2045","FJ2046","FJ2049","FJ2052","FJ2053","FJ2055","FJ2057","FJ2058","FJ2063","FJ2065","FJ2066","FJ2067","FJ2068","FJ2069","FJ2072","FJ2073","FJ2074","FJ2076","FJ2077","FJ2078","FJ2079","FJ2080","FJ2081","FJ2082","FJ2083","FJ2084","FJ2085","FJ2086","FJ2087","FJ2089","FJ2090","FJ2091","FJ2092","FJ2093","FJ2095","FJ2096","FJ2130","FJ2131","FJ2133","FJ2136","FJ2137","FJ2143","FJ2150","FJ2152","FJ2158","FJ2159","FJ2162","FJ2163","FJ2164","FJ2166","FJ2167","FJ2169","FJ2170","FJ2172","FJ2179","FJ2209","FJ2210","FJ2211","FJ2212","FJ2214","FJ2215","FJ2216","FJ2219","FJ2221","FJ2223","FJ2224","FJ2225","FJ2226","FJ2227","FJ2230","FJ2231","FJ2232","FJ2236","FJ2237","FJ2239","FJ2241","FJ2242","FJ2243","FJ2245","FJ2246","FJ2248","FJ2251","FJ2252","FJ2253","FJ2255","FJ2256","FJ2257","FJ2258","FJ2259","FJ2261","FJ2262","FJ2263","FJ2264","FJ2266","FJ2267","FJ2268","FJ2271","FJ2273","FJ2275","FJ2276","FJ2277","FJ2278","FJ2279","FJ2282","FJ2283","FJ2284","FJ2288","FJ2289","FJ2291","FJ2293","FJ2294","FJ2295","FJ2297","FJ2298","FJ2300","FJ2303","FJ2304","FJ2305","FJ2307","FJ2308","FJ2309","FJ2310","FJ2311","FJ2314","FJ2315","FJ2316","FJ2317","FJ2330","FJ2331","FJ2333","FJ2334","FJ2335","FJ2336","FJ2337","FJ2338","FJ2342","FJ2343","FJ2344","FJ2345","FJ2347","FJ2361","FJ2362","FJ2364","FJ2365","FJ2366","FJ2367","FJ2368","FJ2369","FJ2370","FJ2371","FJ2373","FJ2374","FJ2562","FJ2732","FJ2735","FJ2736","FJ2881","FJ2882","FJ2883","FJ2884","FJ2888","FJ2896","FJ2898","FJ2902","FJ2911","FJ2915","FJ2924","FJ2966","FJ2967","FJ2968","FJ2970","FJ2973","FJ2974","FJ2975","FJ2978","FJ2982","FJ2983","FJ2986","FJ2987","FJ2991","FJ2994","FJ2997","FJ3001","FJ3002","FJ3004","FJ3008","FJ3009","FJ3013","FJ3019","FJ3075","FJ3076","FJ3077","FJ3078","FJ3081","FJ3091","FJ3092","FJ3095","FJ3106","FJ3107","FJ3114","FJ3115","FJ3117","FJ3399","FJ3401","FJ3406","FJ3409","FJ3410","FJ3411","FJ3413","FJ3414","FJ3417","FJ3418","FJ3419","FJ3421","FJ3427","FJ3428","FJ3430","FJ3431","FJ3432","FJ3433","FJ3437","FJ3439","FJ3442","FJ3444","FJ3446","FJ3458","FJ3464","FJ3466","FJ3467","FJ3468","FJ3472","FJ3473","FJ3476","FJ3479","FJ3481","FJ3483","FJ3494","FJ3499","FJ3501","FJ3511","FJ3514","FJ3529","FJ3534","FJ3542","FJ3546","FJ3553","FJ3557","FJ3558","FJ3564","FJ3565","FJ3567","FJ3569","FJ3573","FJ3576","FJ3579","FJ3581","FJ3584","FJ3586","FJ3590","FJ3594","FJ3596","FJ3604","FJ3614","FJ3619","FJ3632","FJ3638","FJ3644","FJ3656","FJ1853","FJ1858","FJ1867","FJ1893","FJ1913","FJ1914","FJ1981","FJ1985","FJ1986","FJ1987","FJ1988","FJ1991","FJ1993","FJ1995","FJ1996","FJ2059","FJ2061","FJ2097","FJ2099","FJ2100","FJ2102","FJ2103","FJ2107","FJ2113","FJ2117","FJ2118","FJ2120","FJ2121","FJ2122","FJ2128","FJ2129","FJ2132","FJ2135","FJ2144","FJ2145","FJ2151","FJ2171","FJ2173","FJ2176","FJ2178","FJ2184","FJ2185","FJ2186","FJ2188","FJ2189","FJ2191","FJ2194","FJ2201","FJ2202","FJ2213","FJ2217","FJ2218","FJ2220","FJ2222","FJ2228","FJ2229","FJ2233","FJ2234","FJ2235","FJ2238","FJ2244","FJ2247","FJ2249","FJ2250","FJ2254","FJ2260","FJ2265","FJ2269","FJ2270","FJ2272","FJ2274","FJ2280","FJ2281","FJ2285","FJ2286","FJ2287","FJ2290","FJ2296","FJ2299","FJ2301","FJ2302","FJ2306","FJ2312","FJ2313","FJ2319","FJ2322","FJ2324","FJ2326","FJ2327","FJ2341","FJ2349","FJ2354","FJ2356","FJ2358","FJ2414","FJ2415","FJ2416","FJ2657","FJ2678","FJ2701","FJ2703","FJ2725","FJ2925","FJ2926","FJ2930","FJ2934","FJ2936","FJ2937","FJ2944","FJ2945","FJ2951","FJ2956","FJ3020","FJ3021","FJ3022","FJ3027","FJ3028","FJ3030","FJ3031","FJ3032","FJ3034","FJ3037","FJ3040","FJ3041","FJ3042","FJ3049","FJ3050","FJ3054","FJ3059","FJ3064","FJ3073","FJ3074","FJ3082","FJ3083","FJ3084","FJ3097","FJ3098","FJ3101","FJ3102","FJ3111","FJ3112","FJ3118","FJ3119","FJ3121","FJ3122","FJ3124","FJ3125","FJ3126","FJ3127","FJ3128","FJ3400","FJ3415","FJ3416","FJ3434","FJ3438","FJ3441","FJ3443","FJ3447","FJ3465","FJ3469","FJ3477","FJ3480","FJ3482","FJ3484","FJ3485","FJ3486","FJ3493","FJ3500","FJ3502","FJ3510","FJ3512","FJ3513","FJ3526","FJ3527","FJ3530","FJ3531","FJ3541","FJ3543","FJ3545","FJ3566","FJ3568","FJ3570","FJ3577","FJ3580","FJ3583","FJ3585","FJ3587","FJ3589","FJ3591","FJ3595","FJ3597","FJ3603","FJ3605","FJ3606","FJ3611","FJ3612","FJ3615","FJ3616","FJ3631","FJ3639","FJ3641","FJ3645","FJ3647","FJ3648","FJ3657","FJ3658"]],[["FJ3263","FJ3272","FJ3369","FJ3378","FJ3395","FJ2554","FJ2555","FJ2556","FJ2557","FJ2558"],["FJ2541"],["FJ2441","FJ2442","FJ2443","FJ2444","FJ2445","FJ2446","FJ2447","FJ2448","FJ2449","FJ2451","FJ2452","FJ2453","FJ2454","FJ2455","FJ2456","FJ2457","FJ2458","FJ2459","FJ2476","FJ2535"],["HRA_left_anterior_basal_bronchopulmonary_segment","HRA_left_anterior_bronchopulmonary_segment","HRA_left_apical_bronchopulmonary_segment","HRA_left_lateral_basal_bronchopulmonary_segment","HRA_left_lingula_inferior_bronchopulmonary_segment","HRA_left_lingula_superior_bronchopulmonary_segment","HRA_left_medial_basal_bronchopulmonary_segment","HRA_left_posetrior_basal_bronchopulmonary_segment","HRA_left_posterior_bronchopulmonary_segment","HRA_left_superior_bronchopulmonary_segment","HRA_right_anterior_basal_bronchopulmonary_segment","HRA_right_anterior_bronchopulmonary_segment","HRA_right_apical_bronchopulmonary_segment","HRA_right_lateral_basal_bronchopulmonary_segment","HRA_right_lateral_bronchopulmonary_segment","HRA_right_medial_basal_bronchopulmonary_segment","HRA_right_medial_bronchopulmonary_segment","HRA_right_posterior_basal_bronchopulmonary_segment","HRA_right_posterior_bronchopulmonary_segment","HRA_right_superior_bronchopulmonary_segment"]],[["FJ3145","FJ3147"],["FJ3144","FJ3146"],["FJ3149"]]],"files":[["skeleton","muscles"],["digestive","skeleton"],["heart","arteries","veins"],["respiratory","skeleton"],["urinary"]],"examples":[["FJ2772","FJ3199","FJ3200","FJ3263","FJ3265","FJ3269","FJ3272","FJ3273","FJ3274","FJ3281","FJ3287","FJ3289","FJ3309","FJ3369","FJ3371","FJ3375","FJ3378","FJ3379","FJ3380","FJ3386","FJ3392","FJ3394","FJ3395"],["FJ1478","FJ1478M","FJ1512","FJ1512M"],["FJ1931","FJ1932","FJ3411","FJ3413","FJ3427"]],"mouthBone":["FJ1254","FJ1255","FJ1256","FJ1257","FJ1258","FJ1259","FJ1260","FJ1261","FJ1262","FJ1263","FJ1264","FJ1265","FJ1266","FJ1267","FJ1268","FJ1269","FJ1270","FJ1271","FJ1272","FJ1273","FJ1274","FJ1275","FJ1276","FJ1277","FJ1278","FJ1279","FJ1280","FJ1281","FJ3273","FJ3379"]};
studyData.groups[3][1].push(...["FJ2440","FJ2771","FJ2773","FJ2775","FJ2776","FJ2787","FJ2789","FJ2790","FJ2792","FJ2793","FJ2795","FJ2805","FJ2807","FJ2808"]);
studyData.groups[3][2]=[...new Set([...studyData.groups[3][2],'FJ2450','FJ2539'])];
studyData.groups[3][3]=["HRA_hilum_L","HRA_hilum_lower_L","HRA_hilum_upper_L","HRA_left_anterior_basal_bronchopulmonary_segment","HRA_left_anterior_bronchopulmonary_segment","HRA_left_apical_bronchopulmonary_segment","HRA_left_lateral_basal_bronchopulmonary_segment","HRA_left_lingula_inferior_bronchopulmonary_segment","HRA_left_lingula_superior_bronchopulmonary_segment","HRA_left_medial_basal_bronchopulmonary_segment","HRA_left_posetrior_basal_bronchopulmonary_segment","HRA_left_posterior_bronchopulmonary_segment","HRA_left_superior_bronchopulmonary_segment","HRA_hilum_lower_R","HRA_hilum_middle_R","HRA_hilum_R","HRA_hilum_upper_R","HRA_right_anterior_basal_bronchopulmonary_segment","HRA_right_anterior_bronchopulmonary_segment","HRA_right_apical_bronchopulmonary_segment","HRA_right_lateral_basal_bronchopulmonary_segment","HRA_right_lateral_bronchopulmonary_segment","HRA_right_medial_basal_bronchopulmonary_segment","HRA_right_medial_bronchopulmonary_segment","HRA_right_posterior_basal_bronchopulmonary_segment","HRA_right_posterior_bronchopulmonary_segment","HRA_right_superior_bronchopulmonary_segment"];
// Supporting organs are not part of the route food follows.
systems[1].items.push(
 entry('간','Liver',()=>false,'',0xa85945),
 entry('쓸개','Gallbladder',()=>false,'',0x75854c),
 entry('이자','Pancreas',()=>false,'',0xdab18b),
);
studyData.groups[1].push(
 ['FJ2409','FJ2816','FJ2818','FJ2819','FJ2820','FJ2821','FJ2822','FJ2823'],
 ['FJ2817'],['FJ1895'],
);
const studyIds=studyData.groups.map(group=>new Map(group.flatMap((list,i)=>list.map(n=>[n,i]))));
const modelName=m=>m.userData?.name||m.name;
const partLabels={"FJ3237":"왼쪽 빗장뼈","FJ3362":"오른쪽 빗장뼈","FJ3259":"왼쪽 넙다리뼈","FJ3365":"오른쪽 넙다리뼈","FJ3262":"왼쪽 위팔뼈","FJ3368":"오른쪽 위팔뼈","FJ3289":"아래턱뼈","FJ3275":"왼쪽 무릎뼈","FJ3381":"오른쪽 무릎뼈","FJ3282":"왼쪽 정강뼈","FJ3387":"오른쪽 정강뼈","FJ3279":"왼쪽 어깨뼈","FJ3384":"오른쪽 어깨뼈","FJ3277":"왼쪽 아래팔의 노뼈","FJ3349":"오른쪽 아래팔의 노뼈","FJ3286":"왼쪽 아래팔의 자뼈","FJ3391":"오른쪽 아래팔의 자뼈","FJ1478":"오른쪽 위팔 앞쪽 근육","FJ1478M":"왼쪽 위팔 앞쪽 근육","FJ1512":"오른쪽 위팔 앞쪽 근육","FJ1512M":"왼쪽 위팔 앞쪽 근육","FJ1479":"오른쪽 위팔 뒤쪽 근육","FJ1479M":"왼쪽 위팔 뒤쪽 근육","FJ1433":"오른쪽 넓적다리 앞쪽 근육","FJ1433M":"왼쪽 넓적다리 앞쪽 근육"};
const insideKidney=n=>/^HRA_(?:cortex|renal_(?:columns|papillae|pyramids))_of_(?:left|right)_kidney$/.test(n);
const ribCartilage={"FJ3239":"왼쪽 첫째 갈비연골","FJ3242":"왼쪽 둘째 갈비연골","FJ3245":"왼쪽 셋째 갈비연골","FJ3248":"왼쪽 넷째 갈비연골","FJ3251":"왼쪽 다섯째 갈비연골","FJ3254":"왼쪽 여섯째 갈비연골","FJ3255":"왼쪽 일곱째 갈비연골","FJ3333":"오른쪽 첫째 갈비연골","FJ3335":"오른쪽 둘째 갈비연골","FJ3337":"오른쪽 셋째 갈비연골","FJ3339":"오른쪽 넷째 갈비연골","FJ3341":"오른쪽 다섯째 갈비연골","FJ3343":"오른쪽 여섯째 갈비연골","FJ3345":"오른쪽 일곱째 갈비연골"};
Object.assign(partLabels,ribCartilage);
let detailView=false;

const exactMouthBone=new Set(studyData.mouthBone);
function load(url){if(!cache.has(url))cache.set(url,loader.loadAsync(url).then(g=>g.scene).catch(e=>{cache.delete(url);throw e}));return cache.get(url)}
async function loadSystem(i){return i<0?[]:Promise.all([...studyData.files[i],...(i===0?['joints']:[])].map(async f=>({model:await load('models/studyfi-v6/'+f+'.glb'),f})))}
function cameraTo(target,d,instant=false){let p=target.clone().add(v(0,0,d));if(instant){camera.position.copy(p);controls.target.copy(target);controls.update()}else goal={p,target};}
function fit(box,labelsOn=false,tight=false,view=null){
 if(box.isEmpty())return;
 const c=box.getCenter(v(0,0,0)),size=box.getSize(v(0,0,0));
 const aspect=Math.max(.25,stage.clientWidth/Math.max(1,stage.clientHeight)), th=Math.tan(T.MathUtils.degToRad(camera.fov*.5));
 const w=view?.w??(labelsOn?.63:.84), h=view?.h??(tight?.85:.77);
 // Keep nearby structures in frame when a small bone or muscle is picked.
 const minDistance=sys===0&&tight?1.38:.10;
 const d=Math.max(minDistance,size.y/(2*th*h),size.x/(2*th*aspect*w))+size.z*.58;
 if(labelsOn)c.x+=d*th*aspect*.25;
 if(view)c.y+=view.dy;
 cameraTo(c,d);
}
function overview(){const box=new T.Box3();if(sys<0){box.setFromObject(outline);if(box.isEmpty())cameraTo(v(0,.86,0),3.4);else fit(box,false);return}meshes.forEach(m=>box.expandByObject(m));fit(box,false)}
function boxFor(i){let b=new T.Box3();meshes.filter(m=>m.userData.item===i).forEach(m=>b.expandByObject(m));return b}
function focus(i,hit=null){
 if(!anchors[i])return;
 if(selected!==i){detailView=false;closeStomach();}
 selected=i;selectedMesh=hit;
 let b=hit?new T.Box3().setFromObject(hit):boxFor(i);
 if(sys===2&&i===1&&!hit){const vessel=meshes.find(m=>m.userData.item===i&&studyData.examples[2].includes(modelName(m)));if(vessel)b=new T.Box3().setFromObject(vessel);}
 if(sys===0&&!hit){
  const names=studyData.examples[i];
  const chosen=meshes.filter(m=>m.userData.item===i&&names.includes(modelName(m)));
  if(chosen.length){b=new T.Box3();chosen.forEach(m=>b.expandByObject(m))}
 }
 if(b.isEmpty())cameraTo(anchors[i],.44);
 else if(sys===3&&i===2)fit(b,false,true,{w:.93,h:.92,dy:.014});
 else if(sys===3&&i===3)fit(b,false,false,{w:.75,h:.70,dy:-.014});
 else fit(b,false,true);
 paint(true);panel();labels();
}
const dimming=new Set();
// A second, pre-cut educational mesh occupies the exterior stomach's existing bounds.
const stomachGroup=new T.Group();stomachGroup.visible=false;scene.add(stomachGroup);
let stomachAsset=null, stomachRequest=null, stomachMeshes=[],stomachShown=false,stomachBusy=false;
let stomachMix=0,stomachTransition=null,stomachEpoch=0,stomachError='';
const isStomach=()=>sys===1&&selected===2;
function syncStomachOpacity(){
 stomachGroup.visible=stomachMix>.004;
 for(const m of stomachMeshes)setOrganOpacity(m,stomachMix);
 if(isStomach()){
  for(const m of meshes)if(m.userData.item===2){dimming.delete(m);setOrganOpacity(m,1-stomachMix);}
 }
}
function closeStomach(){
 stomachEpoch++;stomachShown=false;stomachBusy=false;stomachError='';
 stomachMix=0;stomachTransition=null;syncStomachOpacity();
}
async function loadStomachInside(){
 if(!stomachRequest)stomachRequest=load('models/stomach-inside.glb').then(model=>{
  const modelCopy=model.clone(true);modelCopy.updateMatrixWorld(true);
  const bounds=new T.Box3().setFromObject(modelCopy);
  if(bounds.isEmpty())throw new Error('empty stomach');
  const parts=[];
  modelCopy.traverse(m=>{
   if(!m.isMesh)return;
   m.material=m.material.clone();m.material.side=T.FrontSide;parts.push(m);
  });
  if(!parts.some(m=>/rugae/i.test(m.name)))throw new Error('missing folds');
  stomachGroup.add(modelCopy);stomachMeshes=parts;
  return {center:bounds.getCenter(v(0,0,0)),size:bounds.getSize(v(0,0,0))};
 }).catch(e=>{stomachRequest=null;throw e});
 return stomachRequest;
}
async function toggleStomach(){
 if(!isStomach()||stomachBusy)return;
 if(!stomachShown&&!stomachAsset){
  const epoch=++stomachEpoch;stomachBusy=true;stomachError='';panel();$('stomach-inside')?.focus({preventScroll:true});
  try{const asset=await loadStomachInside();if(epoch!==stomachEpoch||!isStomach())return;stomachAsset=asset;}
  catch(e){if(epoch!==stomachEpoch||!isStomach())return;stomachBusy=false;stomachError='위 단면을 불러오지 못했어요. 다시 눌러 주세요.';panel();return;}
  stomachBusy=false;
 }
 const dest=boxFor(2);
 if(dest.isEmpty())return;
 const size=dest.getSize(v(0,0,0)),center=dest.getCenter(v(0,0,0));
 stomachGroup.scale.set(size.x/stomachAsset.size.x,size.y/stomachAsset.size.y,size.z*.83/stomachAsset.size.z);
 stomachGroup.position.copy(center).sub(stomachAsset.center.clone().multiply(stomachGroup.scale));
 stomachShown=!stomachShown;
 if(stomachShown)fit(dest,false,true);
 if(reduceMotion?.matches){stomachMix=stomachShown?1:0;stomachTransition=null;syncStomachOpacity();}
 else stomachTransition={from:stomachMix,to:stomachShown?1:0,start:performance.now()};
 panel();$('stomach-inside')?.focus({preventScroll:true});
}
function stepStomach(now){
 if(!stomachTransition||!isStomach())return;
 const {from,to,start}=stomachTransition;
 const t=Math.min(1,Math.max(0,(now-start)/630));
 const smooth=t*t*(3-2*t);
 stomachMix=from+(to-from)*smooth;
 syncStomachOpacity();
 if(t===1)stomachTransition=null;
}
const reduceMotion=globalThis.matchMedia?.('(prefers-reduced-motion: reduce)');
function setOrganOpacity(m,opacity){
 m.visible=opacity>.004;m.material.opacity=opacity;
 m.material.transparent=opacity<1;m.material.depthWrite=opacity===1;
 m.renderOrder=m.userData.item===-1?3:opacity<1?2:0;
}
function fadeOrgans(){
 for(const m of dimming){
  const op=m.userData.targetOpacity, current=m.material.opacity;
  if(Math.abs(op-current)<.012){setOrganOpacity(m,op);dimming.delete(m);}
  else setOrganOpacity(m,current+(op-current)*.24);
 }
}
function paint(animate=false){for(const m of meshes){let i=m.userData.item, skin=i===-1;let color=skin?0xcdbba8:systems[sys]?.items[i]?.color||0xcdbba8;const n=modelName(m); if(sys===1&&i===0&&exactMouthBone.has(n))color=0xffe2b8;if(sys===2&&i===1)color=m.userData.family==='veins'?0x436ea4:0xb95544;let op=selected<0||selected===i?1:sys===0?.16:.35;
 if(m.userData.guide){color=sys===0?0x70a4b4:sys===1?0xb88358:0x42768e;}
 if(sys===1&&i>=6&&selected!==i)op=selected<0?.22:selected>=6?.28:.21;
 if(sys===1&&selected>=6&&i<6&&i>=0)op=i===3?.32:.23;
 if(sys===0&&m.userData.family==='joints')color=0x6599aa;
 if(sys===0&&selected>=0&&m===selectedMesh)color=0xf3a545;
 if(sys===4&&i===0){if(insideKidney(n)){op=selected===0&&detailView?(n.includes('cortex')?.22:1):0;color=n.includes('pyramids')?0xd29853:n.includes('columns')?0xd9826c:n.includes('papillae')?0xf6d5a0:0xd98d7c;}else if(selected===0&&detailView)op=0;}
 if(sys===4&&selected<0){if(i===1)color=0xd4aa62;if(i===2)color=0xb47a54;}
 if(sys===3){
  if(i===0&&m.userData.family==='skeletal')color=0xc9af87;
  if(i===3){
   color=n.startsWith('HRA_left_')||/_L$/.test(n)?0xbb6b67:0xce856d;
   m.material.side=T.DoubleSide;
   op=selected===2?0:selected===3?1:selected<0?.48:.26;
  }
  if(selected===2&&i===1)op=.65;
  if(selected===3&&(i===1||i===2))op=0;
 }
 m.material.color.setHex(color);
 m.userData.targetOpacity=op;dimming.delete(m);
 if(animate&&!reduceMotion?.matches&&m.visible&&op>0&&op<1&&Math.abs(m.material.opacity-op)>.012)dimming.add(m);
 else setOrganOpacity(m,op);
 }
 if(isStomach()&&stomachMix>0)syncStomachOpacity();
}
const organText={"뼈":"팔꿈치를 굽힐 때 팔의 모양은 달라지지만, 팔 속 뼈가 고무처럼 휘는 건 아니에요. 위팔뼈와 아래팔뼈가 만나는 곳에서 두 뼈 사이의 각도가 달라져요. 이렇게 뼈와 뼈가 만나는 곳을 **관절**이라고 해요. 뼈는 몸을 움직일 때 지렛대처럼 쓰이기도 하고, 머리뼈나 갈비뼈처럼 중요한 기관을 감싸 보호하기도 해요.\n그럼 뼈는 어디에서 길어질까요? 자라는 아이의 팔과 다리에 있는 긴 뼈 끝에는 **성장판**이 있어요. 이 부분에서 새 뼈가 만들어지면서 뼈가 길어져요. 성장판이 닫히는 시기는 사람마다 다르지만, 닫힌 뒤에는 그 뼈가 더 길어지지 않아요. 그렇다고 뼈가 다 자란 날부터 바로 약해지는 건 아니에요. 키 성장이 끝난 뒤에도 뼈 조직의 양은 한동안 늘어날 수 있어요.","근육":"팔을 천천히 굽히면서 다른 손으로 위팔 앞쪽을 만져 보세요. 힘을 주면 앞쪽 근육이 단단해지는 게 느껴져요. 이 근육이 짧아지며 아래팔뼈를 당기기 때문에 팔이 굽혀져요. 다시 팔을 펼 때 같은 근육이 뼈를 반대로 밀어내는 건 아니에요. 이번에는 위팔 뒤쪽 근육이 주로 힘을 써서 뼈를 당겨요. 근육은 밀기보다 당기는 방식으로 뼈를 움직여서, 반대 방향으로 움직일 때는 다른 근육이 힘을 써요.\n손가락을 움직일 때 힘이 꼭 손가락에서만 나오는 것도 아니에요. 손가락을 움직이는 근육 중에는 아래팔에 있는 것도 있어요. 그 근육에 붙은 길고 질긴 **힘줄**이 손가락뼈까지 이어져서 힘을 전달해요. 주먹을 쥘 때 아래팔에도 힘이 들어가는 이유예요.","입":"밥을 오래 씹다 보면 처음보다 단맛이 느껴질 때가 있어요. 입에서 음식을 잘게 부수는 일만 일어나는 게 아니기 때문이에요. 밥의 주성분인 녹말은 작은 당들이 길게 이어진 형태인데, 침 속의 물질이 그 긴 줄을 더 짧게 잘라 주기 시작해요. 잘게 부순 음식을 혀가 침과 골고루 섞어 주면, 삼키기도 쉬워져요.","식도":"누워서 침을 삼켜도 침은 위까지 가요. 식도는 우리가 삼킨 것을 위까지 보내는 통로예요. 식도 벽의 근육은 삼킨 것의 바로 뒤부터 차례로 오므라들면서 위가 있는 방향으로 밀어 줘요. 말랑한 관을 뒤에서부터 조금씩 눌러 내용물을 밀어내는 모습과 비슷해요. 그래서 음식은 식도 안에서 그냥 떨어지는 게 아니라, 근육의 움직임을 따라 이동해요.","위":"위로 들어온 음식은 곧장 작은창자로 쏟아지지 않아요. 위가 음식을 잠깐 담아 두고, 벽의 근육을 움직여 위액과 섞은 뒤 조금씩 보내요. 위액에는 강한 산이 들어 있어서 소화를 도우면서, 음식과 함께 들어온 많은 세균이 살아남기 어렵게도 해요. 그런데 위는 왜 그 산에 상하지 않을까요? 위 안쪽을 덮은 미끈한 점액층이 위 벽을 보호해 줘요.","작은창자":"위에서 물러진 음식은 작은창자에 도착해 더 작은 물질로 나뉘어요. 그중 우리 몸에 필요한 영양소 대부분은 작은창자 벽을 지나 몸속으로 들어가요. 이걸 **흡수**라고 해요. 작은창자 안쪽을 자세히 들여다보면 매끈한 미끄럼틀처럼 생기지 않았어요. 주름과 **융털**이라고 하는 아주 작은 돌기들이 있어요. 이 돌기들 덕분에 작은창자 안쪽에서 영양소를 흡수할 수 있는 면이 넓어져요.","큰창자":"작은창자를 지난 내용물에도 물이 남아 있어요. 큰창자는 그 물의 일부를 다시 받아들이고, 남은 내용물은 점점 더 되직해져 대변이 돼요. 큰창자에 사는 세균은 우리가 다 소화하지 못한 음식물 성분의 일부를 분해해요. 그때 기체도 만들어져요. 방귀에 들어 있는 기체 중에는 입으로 삼킨 공기도 있지만, 이렇게 큰창자에서 만들어진 것도 있어요.","항문":"큰창자의 끝부분을 **직장**이라고 해요. 대변은 여기 잠시 머물렀다가 그 아래의 출구인 항문으로 나와요. 항문 둘레에는 고리 모양의 근육이 있어 평소에는 출구를 닫아 둬요. 그중에는 우리가 힘을 줘 조절할 수 있는 근육도 있어서, 대변이 직장에 도착했다고 해서 곧바로 나오는 것은 아니에요.","심장":"손목을 가볍게 짚어 보면 일정하게 톡톡 뛰는 느낌이 나요. 손목에 심장이 있는 것도 아닌데 왜 그럴까요? 가슴 안의 심장이 혈액을 힘껏 밀어낼 때 혈관 벽도 순간적으로 늘어났다가 돌아와요. 그 움직임이 손목까지 전해져 느껴지는 것이 **맥박**이에요.\n심장이 오므라들면 혈액이 밖으로 나가고, 힘을 풀면 돌아온 혈액으로 다시 채워져요. 우리가 잠들어 있어도 이 움직임이 계속되는 건 심장 안에 박동을 시작하는 신호를 스스로 만드는 부분이 있기 때문이에요. 운동장에서 달린 뒤 가슴이 평소보다 쿵쿵 뛰는 건, 일하는 근육에 산소를 더 빨리 보내야 해서 심장이 혈액을 더 자주 내보내기 때문이에요.","혈관":"심장이 피를 한 번 밀어냈다고 해서, 그 피가 심장 밖에서 사라지는 건 아니에요. 심장에서 나가는 길을 **동맥**, 심장으로 돌아오는 길을 **정맥**이라고 해요. 몸속을 가다 보면 혈관은 실처럼 아주 가는 길로 갈라져요. 이렇게 가는 혈관을 **모세 혈관**이라고 해요. 혈액은 그곳에서 산소와 영양소를 몸에 건네고, 이산화 탄소 같은 물질을 받아 다시 돌아와요.\n피부 아래로 보이는 정맥은 파랗게 보이기도 해요. 그렇다고 그 속에 파란 피가 흐르는 건 아니에요. 피는 산소를 얼마나 가지고 있느냐에 따라 더 밝거나 어두워 보일 수 있지만, 둘 다 붉은색이에요. 피부를 지나 우리 눈으로 돌아오는 빛 때문에 혈관이 파란빛으로 보일 수 있어요.","코":"찬 공기를 들이마셔도 그 공기가 바깥 온도 그대로 폐까지 가는 건 아니에요. 공기가 코 안쪽 표면을 지나면서 조금 더 따뜻하고 촉촉해져요. 끈끈한 점액은 들이마신 먼지의 일부를 붙잡아요. 코는 음식 맛을 느낄 때도 한몫해요. 코가 막히면 혀로 단맛이나 짠맛은 느껴도, 음식의 냄새를 잘 맡지 못해 평소와 같은 풍미를 느끼기 어려워요.","숨관":"코로 들어온 공기는 목을 지나 **숨관**으로 들어가요. 숨관은 가슴 쪽으로 내려가는 공기의 길이고, 음식물이 내려가는 식도와는 다른 관이에요. 숨관 벽에는 고리처럼 생긴 연골이 여러 개 붙어 있어요. 연골은 뼈보다 잘 휘지만 모양을 받쳐 줄 수 있는 조직이에요. 그래서 목을 움직여도 숨관이 종이 빨대처럼 쉽게 눌려 막히지 않아요.","숨관가지":"숨관은 가슴 안쪽에서 두 갈래로 갈라져요. 한 갈래는 오른쪽 폐, 다른 갈래는 왼쪽 폐로 들어가요. 하지만 공기의 길이 거기서 끝나는 건 아니에요. 폐 안에서 굵은 길이 더 가는 길로, 그 길이 다시 더 가는 길로 여러 번 갈라져요. 폐의 한쪽에만 공기가 모이는 게 아니라 안쪽 여러 곳으로 퍼질 수 있는 이유예요.","폐":"숨을 들이마시면 폐 속 아주 작은 공기주머니까지 공기가 들어와요. 이 주머니 바로 곁에는 가느다란 혈관이 지나가요. 공기 속 산소는 그 얇은 벽을 지나 혈액으로 들어가요. 반대로 혈액이 가져온 이산화 탄소는 주머니 쪽으로 옮겨 왔다가, 우리가 숨을 내쉴 때 몸 밖으로 나가요.\n두 폐가 거울처럼 똑같이 생긴 건 아니에요. 오른쪽 폐는 세 부분, 왼쪽 폐는 두 부분으로 나뉘어요. 심장이 가슴 가운데에서 왼쪽으로 조금 치우쳐 있어, 왼쪽 폐가 오른쪽보다 작아요.","콩팥":"콩팥은 등 쪽에 하나씩 있는 콩 모양의 기관이에요. 혈액이 콩팥을 지나면, 몸에서 생긴 노폐물과 물 등이 걸러져요. 여기서 오줌이 만들어지지만, 걸러 낸 물이 전부 오줌으로 나가는 건 아니에요. 몸에 필요한 물은 대부분 혈액으로 다시 돌아가요. 콩팥은 필요 없는 찌꺼기를 내보낼 뿐 아니라, 우리 몸에 물이 너무 많거나 너무 적지 않게 조절하는 데에도 도움을 줘요.","오줌관":"콩팥에서 만들어진 오줌은 가느다란 **오줌관**을 타고 방광에 도착해요. 양쪽 콩팥에서 관이 하나씩 내려오지만, 둘 다 같은 방광으로 이어져요. 서 있을 때만 오줌이 흘러가는 건 아니에요. 오줌관 벽의 근육이 위쪽부터 차례로 오므라들며 오줌을 밀어 보내요. 식도가 삼킨 음식을 밀어 보내는 것과 비슷해서, 누워서 자는 동안에도 오줌은 방광에 모여요.","방광":"방광은 오줌이 들어오는 동안 잠시 담아 두는 주머니예요. 처음엔 작지만, 오줌이 모일수록 벽이 조금씩 늘어나요. 어느 정도 늘어나면 신호가 뇌에 전달되어 화장실에 가고 싶다는 걸 느끼게 돼요. 그러니까 화장실에 가고 싶은 순간에 방광에서 오줌을 새로 만드는 게 아니에요. 콩팥에서 이미 만들어진 오줌이 방광에 모여 있다가 몸 밖으로 나가는 거예요."};
Object.assign(organText,{
 '간':'간은 오른쪽 윗배에 있는 큰 기관이에요. 음식이 간을 지나가지는 않지만, 간은 작은창자에서 쓰는 **쓸개즙**을 만들어요. 쓸개즙은 큰 기름방울을 작은 방울들로 나누는 데 도움을 줘요. 기름이 넓게 퍼져 소화액과 닿는 곳이 늘면, 지방을 더 잘 소화할 수 있어요.',
 '쓸개':'쓸개는 간 아래에 붙어 있는 작은 주머니예요. 이름과 달리, 쓸개즙을 만드는 곳은 쓸개가 아니라 간이에요. 쓸개는 간에서 만들어진 쓸개즙을 모아 두었다가, 필요할 때 관을 통해 작은창자로 내보내요. 그래서 먹은 음식이 쓸개 안으로 들어가지 않아도 소화를 도울 수 있어요.',
 '이자':'이자는 위 뒤쪽에 있는 길쭉한 기관이에요. 이자에서 만든 소화액은 가느다란 관을 통해 작은창자로 들어가요. 이 소화액은 밥의 녹말, 달걀의 단백질, 기름의 지방을 몸이 흡수하기 쉬운 작은 물질로 나누는 데 도움을 줘요. 음식은 이자를 거치지 않고, 이자가 만든 소화액과 작은창자에서 만나요.'
});
const organPhotos={"입":"<figure><img loading=\"lazy\" src=\"images/dental-model.webp\" alt=\"치아와 잇몸을 보여 주는 모형\"><figcaption>치아 모형에서 앞니와 어금니의 모양이 어떻게 다른지 살펴봐요.<br><a href=\"https://commons.wikimedia.org/wiki/File:Dental_model_demonstrating_oral_anatomy_with_detailed_teeth_and_gum_structure_in_clear_display.jpg\">Nenad Stojković · 원본</a> · <a href=\"https://creativecommons.org/licenses/by/2.0/\">CC BY 2.0</a> · 크기 조정 및 WebP 변환</figcaption></figure>","작은창자":"<figure><img loading=\"lazy\" src=\"images/villi-sem.webp\" alt=\"작은창자 안쪽에 촘촘히 솟은 융털의 흑백 전자현미경 사진\"><figcaption>작은창자 안쪽을 전자현미경으로 본 모습이에요. 융털이 잎처럼 촘촘히 솟아 있어요.<br><a href=\"https://wellcomecollection.org/works/rmkkq4qs\">Giorgio Gabella / Wellcome Collection · 원본</a> · <a href=\"https://creativecommons.org/licenses/by/4.0/\">CC BY 4.0</a> · 크기 조정 및 WebP 변환</figcaption></figure>","폐":"<figure><img loading=\"lazy\" src=\"images/chest-xray.webp\" alt=\"폐와 갈비뼈가 보이는 정상 가슴의 엑스선 사진\"><figcaption>가슴을 엑스선으로 찍은 사진이에요. 공기가 들어 있는 폐는 어둡게, 갈비뼈는 밝게 보여요.<br><a href=\"https://commons.wikimedia.org/wiki/File:Normal_posteroanterior_(PA)_chest_radiograph_(X-ray).jpg\">Mikael Häggström · 원본</a> · <a href=\"https://creativecommons.org/publicdomain/zero/1.0/\">CC0 1.0</a> · 크기 조정 및 WebP 변환</figcaption></figure>"};
function panel(){
 const layout=$('explorer');layout.dataset.home=String(sys<0);
 if(sys<0){
  info.innerHTML='<h1>우리 몸 탐구실</h1><p>살펴볼 기관계를 선택하세요. 입체 모형을 움직이며 우리 몸의 구조와 하는 일을 알아봅시다.</p>'+systems.map((s,i)=>`<button class="entry" data-system="${i}">${s.name}<span aria-hidden="true">›</span></button>`).join('');
  info.querySelectorAll('[data-system]').forEach(b=>b.onclick=()=>switchSystem(+b.dataset.system));info.scrollTop=0;return;
 }
 const s=systems[sys];
 if(selected<0){
  const notes={0:'푸른색은 갈비연골이에요. 8~10번의 앞쪽 연결은 학습용 도식이고, 11~12번은 앞에서 연결되지 않아요.',1:'음식은 입에서 목(인두)을 거쳐 식도로 가요. 간·쓸개·이자는 음식이 직접 지나가지 않지만 소화를 도와요. 모형에는 인두의 일부만 나와요.',3:'코 안에서 후두까지 이어지는 통로는 이 모형에 일부만 나와요.'};
  info.innerHTML=`<h2>${s.name}</h2><p>모형이나 모형 아래 기관 이름을 눌러 살펴보세요.</p>${notes[sys]?`<p class="part-name">${notes[sys]}</p>`:''}`;
 }else{
  const o=s.items[selected],part=sys===0&&selectedMesh?partLabels[modelName(selectedMesh)]:null,canDetail=sys===4&&selected===0;
  const resp=sys===3&&selected===3?`<p class="part-name">양쪽 폐의 겉모양을 보여 줘요.</p><button id="resp-view" data-target="2">숨관가지 보기 <span aria-hidden="true">›</span></button>`:sys===3&&selected===2?`<p class="part-name">폐의 겉모양을 숨겨 양쪽으로 뻗는 숨관가지를 보여 줘요.</p><button id="resp-view" data-target="3">폐 겉모양 보기 <span aria-hidden="true">›</span></button>`:'';
  const stomachTool=isStomach()?`<button id="stomach-inside" aria-pressed="${stomachShown}" ${stomachBusy?'aria-disabled="true"':''}>${stomachBusy?'위 단면 불러오는 중…':stomachShown?'위 겉모양 보기':'위 안쪽 보기'}</button>${stomachError?`<p role="status" class="part-name">${stomachError}</p>`:stomachShown?'<p class="part-name">앞쪽을 열어 안쪽 주름을 보여 주는 학습용 모형이에요. 위가 음식으로 채워져 늘어나면 이 주름은 펴져요.</p>':''}`:'';
  const supporting=sys===1&&selected>=6;
  const paragraphs=(organText[o.name]??o.desc).split('\n').map(p=>`<p>${p.replace(/\*\*(.+?)\*\*/g,'<strong>$1</strong>')}</p>`).join('');
  info.innerHTML=`<button id="back">← ${s.name} 전체</button><p class="crumb">${supporting?'소화를 돕는 기관':s.name}</p><h2>${o.name}</h2>${part?`<p class="part-name">선택한 부위: ${part}</p>`:''}${canDetail?`<button id="detail-view" aria-pressed="${detailView}">${detailView?'콩팥 겉보기':'콩팥 속 보기'}</button>`:''}${resp}${stomachTool}${sys===1&&selected===5?'<p class="part-name">직장 아래에 보이는 짧은 출구는 위치를 설명하는 도식이에요.</p>':''}${paragraphs}${organPhotos[o.name]??''}${supporting?'<p class="source-note"><a href="https://www.niddk.nih.gov/health-information/digestive-diseases/digestive-system-how-it-works">설명 출처: 미국 국립당뇨병·소화기·신장질환연구소</a></p>':''}`;
  const stomachButton=$('stomach-inside');if(stomachButton)stomachButton.onclick=toggleStomach;
  const respButton=$('resp-view');if(respButton)respButton.onclick=()=>{focus(+respButton.dataset.target);$('resp-view')?.focus?.()};
  const detail=$('detail-view');if(detail)detail.onclick=()=>{detailView=!detailView;paint();panel();$('detail-view')?.focus?.()};
  $('back').onclick=()=>{closeStomach();selected=-1;detailView=false;selectedMesh=null;overview();paint(true);panel();labels();$('labels').firstElementChild?.focus({preventScroll:true})};
 }
 info.scrollTop=0;
}
function addGuide(points,radius,item,role){
 const curve=new T.CatmullRomCurve3(points.map(p=>v(...p)));
 const geometry=new T.TubeGeometry(curve,Math.max(8,points.length*6),radius,10,false);
 const material=new T.MeshStandardMaterial({color:0xba865c,roughness:.62,side:T.DoubleSide});
 const mesh=new T.Mesh(geometry,material);
 mesh.name=role;mesh.userData.item=item;mesh.userData.guide=role;root.add(mesh);meshes.push(mesh);return mesh;
}
function addContinuity(i){
 if(i===0){
  for(const s of [-1,1]){
   const raw=[[s*.093,1.103,.187],[s*.088,1.092,.177],[s*.089,1.071,.156],[s*.096,1.048,.137],[s*.106,1.035,.123]];
   const tip=[[s*.117,1.0885,.1614],[s*.120,1.0603,.1341],[s*.119,1.0349,.1164]];
   const world=p=>[p[0],p[1]+.07,p[2]-.092];
   addGuide(raw.map(world),.006,0,'rib-arch-schematic');
   for(let k=0;k<3;k++)addGuide([tip[k],[(tip[k][0]+raw[k+1][0])*.5,(tip[k][1]+raw[k+1][1])*.5,(tip[k][2]+raw[k+1][2])*.5],raw[k+1]].map(world),.0055,0,'rib-arch-schematic');
  }
 }
 if(i===1){
  // The source contains the rectum; only its terminal extension below it is schematic.
  addGuide([[.001,.838,-.050],[.001,.827,-.053],[0,.815,-.051],[0,.804,-.047]],.0075,5,'digestive-exit');
  const dot=new T.Mesh(new T.SphereGeometry(.006,14,10),new T.MeshStandardMaterial({color:0x9a5c45,roughness:.7}));
  dot.position.set(0,.804,-.047);dot.userData.item=5;dot.userData.guide='digestive-exit';dot.name='digestive-exit';root.add(dot);meshes.push(dot);
 }

}

function labels(){
 const group=$('labels');
 if(sys<0){group.replaceChildren();return}
 if(group.dataset.system!==String(sys)||!group.children.length){
  group.dataset.system=String(sys);
  const children=systems[sys].items.map((o,i)=>{const b=document.createElement('button');b.type='button';b.dataset.organ=String(i);b.textContent=o.name;b.onclick=()=>focus(i);return b});
  if(sys===1){const title=document.createElement('span');title.className='group-label';title.textContent='소화를 돕는 기관';children.splice(6,0,title)}
  group.replaceChildren(...children);
 }
 Array.from(group.children).filter(b=>b.dataset.organ!==undefined).forEach(b=>{const active=+b.dataset.organ===selected;b.classList.toggle('active',active);b.setAttribute('aria-pressed',String(active))});
}
async function switchSystem(i){let token=++version;closeStomach();sys=i;selected=-1;selectedMesh=null;detailView=false;goal=null;setOutlineMode();panel();$('labels').replaceChildren();labels();$('status').textContent='3D 모형을 불러오는 중…';document.querySelectorAll('nav button').forEach((b,j)=>{b.classList.toggle('active',j===i+1);if(j===i+1)b.setAttribute('aria-current','page');else b.removeAttribute('aria-current')});try{root.visible=false;let models=await loadSystem(i);if(token!==version)return;dimming.clear();for(const m of meshes){m.material.dispose();if(m.userData.guide)m.geometry.dispose();}root.clear();meshes=[];models.forEach(({model,f})=>{let clone=model.clone(true);clone.position.y+=.07;clone.position.z-=.092;clone.traverse(m=>{if(!m.isMesh)return;const name=modelName(m);const special=i===1&&f==='digestive'?(name==='FJ2571'?5:['FJ2770','FJ2814'].includes(name)?0:undefined):undefined;const item=special!=null?special:i===0&&f==='joints'?(Object.hasOwn(ribCartilage,name)?0:undefined):i===4&&insideKidney(name)?0:studyIds[i]?.get(name);if(item==null){m.visible=false;return}m.userData.family=f;m.userData.item=item;const source=Array.isArray(m.material)?m.material[0]:m.material;m.material=new T.MeshStandardMaterial({map:source?.map??null,vertexColors:!!m.geometry.getAttribute('color'),roughness:source?.roughness??.65,metalness:0,side:T.FrontSide});meshes.push(m)});root.add(clone)});addContinuity(i);root.visible=true;root.updateMatrixWorld(true);anchors=i<0?[]:systems[i].items.map((o,j)=>{let b=boxFor(j);if(!b.isEmpty())return b.getCenter(v(0,0,0));if(i===1&&j===5){let c=boxFor(4);return v(c.getCenter(v(0,0,0)).x,c.min.y-.025,c.getCenter(v(0,0,0)).z)}return v(0,1.55,.08)});paint();if(i<0)meshes.filter(m=>m.parent&&m.userData.item===-1).forEach(m=>{m.material.opacity=.8;m.material.depthWrite=true});overview();labels();$('status').textContent='드래그: 회전 · 휠 또는 두 손가락: 확대';window.atlasReady=true}catch(e){if(token===version)$('status').textContent='모델 로딩 실패: '+e.message;console.error(e)}}
$('nav').innerHTML='<button data-i="-1" aria-label="홈: 우리 몸 탐구실"><span class="home-full">우리 몸 탐구실</span><span class="home-short">홈</span></button>'+systems.map((s,i)=>`<button data-i="${i}" aria-label="${s.name}"><span class="name-full">${s.name}</span><span class="name-short">${s.name.replace('기관','')}</span></button>`).join('');$('nav').querySelectorAll('button').forEach(b=>b.onclick=()=>switchSystem(+b.dataset.i));$('reset').onclick=()=>selected<0?overview():focus(selected,selectedMesh);controls.addEventListener('start',()=>goal=null);
let down;renderer.domElement.addEventListener('pointerdown',e=>down=[e.clientX,e.clientY]);renderer.domElement.addEventListener('pointerup',e=>{if(!down||Math.hypot(e.clientX-down[0],e.clientY-down[1])>7||sys<0)return;let r=renderer.domElement.getBoundingClientRect(),ray=new T.Raycaster();ray.setFromCamera(new T.Vector2((e.clientX-r.left)/r.width*2-1,1-(e.clientY-r.top)/r.height*2),camera);let hit=ray.intersectObjects(meshes.filter(m=>m.visible&&m.userData.item>=0&&(sys!==1||selected>=6||m.userData.item<6)),false)[0];if(hit&&root.visible)focus(hit.object.userData.item,sys===0||sys===2?hit.object:null)});
new ResizeObserver(()=>{let w=stage.clientWidth,h=stage.clientHeight;if(!w||!h)return;renderer.setSize(w,h,false);camera.aspect=w/h;camera.updateProjectionMatrix();if(!root.visible)return;if(selected<0)overview();else focus(selected,selectedMesh)}).observe(stage);cameraTo(v(0,.86,0),3.4,true);function frame(){requestAnimationFrame(frame);if(goal){camera.position.lerp(goal.p,.085);controls.target.lerp(goal.target,.085);if(camera.position.distanceTo(goal.p)<.001&&controls.target.distanceTo(goal.target)<.001)goal=null}fadeOrgans();stepStomach(performance.now());controls.update();renderer.render(scene,camera);}frame();switchSystem(-1);
