import {ANIMALS,voice,title} from './animals.js';
import {tricks} from './tricks.js';
import {drawHome,HOME_TOP} from './homes.js';

const $=i=>document.getElementById(i), R=Math.random, PI=Math.PI, TAU=PI*2;
const clamp=(v,a,b)=>v<a?a:v>b?b:v, mix=(a,b,t)=>a+(b-a)*t, said=[], pick=a=>{let q=a.filter(x=>!said.includes(x));if(!q.length)q=a.filter(x=>x!==said[said.length-1]);if(!q.length)q=a;return q[R()*q.length|0]};
const calm=matchMedia('(prefers-reduced-motion: reduce)').matches;

const cv=$('fx'),bed=$('bed');let c=cv.getContext('2d');const main=c,ground=bed.getContext('2d');let W=0,H=0,D=1,OX=0,OY=0,VW=0,VH=0,small=0,work=null,onState=()=>{},rects=new Map;
const left=()=>work?work.l:0,right=()=>work?work.r:W,bottom=()=>work?work.b:H,floor=()=>bottom()-3;
const rect=id=>rects.get(id);
const lite=(()=>{const g=document.createElement('canvas').getContext('webgl');if(!g)return true;const e=g.getExtension('WEBGL_debug_renderer_info'),n=e?g.getParameter(e.UNMASKED_RENDERER_WEBGL):'';g.getExtension('WEBGL_lose_context')?.loseContext();return /swiftshader|basic render|llvmpipe|software/i.test(n)})();
const weak=lite&&(navigator.hardwareConcurrency||4)<8;
const fit=()=>{D=Math.min(devicePixelRatio||1,lite?1.5:2);W=innerWidth;H=innerHeight;VW=VH=0};
const place=(k,x,y)=>c.setTransform(D*k,0,0,D*k,(x-OX)*D,(y-OY)*D);
addEventListener('resize',fit);fit();

class Sp{constructor(v,k,z){this.x=v;this.t=v;this.v=0;this.k=k;this.d=2*z*Math.sqrt(k)}
 step(h){this.v+=((this.t-this.x)*this.k-this.v*this.d)*h;this.x+=this.v*h}}
const z=calm?1:0;
const S={swell:new Sp(0,190,.45),
 x:new Sp(W*.5,70,.85),y:new Sp(H*.62,70,.9),dir:new Sp(1,260,z||.75),
 sq:new Sp(0,420,z||.32),pitch:new Sp(0,130,z||.5),head:new Sp(0,150,z||.5),headY:new Sp(0,180,z||.55),
 ear:new Sp(0,170,z||.22),beard:new Sp(0,120,z||.2),tail:new Sp(0,200,z||.3),
 lid:new Sp(1,300,1),brow:new Sp(0,200,.8),smile:new Sp(1,160,.8),open:new Sp(0,320,.7),
 red:new Sp(0,60,1),joy:new Sp(1,120,1),lie:new Sp(0,60,.85),lunge:new Sp(0,520,.7),
 spin:new Sp(0,70,.95),run:new Sp(0,120,1),bub:new Sp(0,320,z||.5),puff:new Sp(0,150,z||.45),paw:new Sp(0,170,z||.55),wet:new Sp(0,40,1),sw:new Sp(0,62,z||.13),lx:new Sp(0,220,.9),ly:new Sp(0,220,.9)};
const all=Object.values(S);

const MOOD={
 happy:{lid:1,brow:-.1,smile:1,head:-.06,headY:0,ear:-.25,red:0,joy:1,k:85,tail:1},
 tired:{lid:.62,brow:-.2,smile:.25,head:.22,headY:4,ear:.5,red:0,joy:0,k:24,tail:.25},
 angry:{lid:.85,brow:.4,smile:-.55,head:.1,headY:1,ear:.2,red:.45,joy:0,k:130,tail:.5},
 sick:{lid:.64,brow:-.2,smile:.1,head:.16,headY:4,ear:.6,red:0,joy:0,k:22,tail:.15}};
const w={happy:1,tired:0,angry:0,sick:0};
const SAY={
 happy:['Be be!','Năm mới vui ghê!','Lì xì đâu?','Hihi!','Hôm nay đẹp trời ghê!','Dê cưng không nè?','Tết này về quê không?','Bấm nữa đi!','Yêu bạn nhất!','Cười cái coi!','Bánh chưng hay bánh tét?','Nhột quá à!','Năm nay là năm của dê!','Có cỏ non không?','Bạn giỏi ghê!','Vui như Tết!','Mặc áo mới chưa?','Mùi mứt gừng thơm quá!','Dê dễ thương quá trời!','Chúc bạn phát tài!','La la la~','Hôm nay vui quá trời!','Cười lên cho đời tươi!','Có bạn là dê vui rồi!','Đập tay cái nào!','Ôm một cái nha!','Bạn làm tốt lắm đó!','Dê thương bạn ghê!'],
 tired:['Haizz…','Mấy giờ rồi?','Sắp tới giờ ngủ rồi hả…','Oáp…','Mơ giấc mơ đẹp nha…','Cà phê đâu rồi…','Mắt dê díp lại rồi…','Năm phút nữa thôi…','Sạc pin xíu là khoẻ…','Nghỉ chút rồi chơi tiếp…','Buồn ngủ quá…','Cái gối này êm ghê…','Ru dê ngủ đi…','Tối qua ham chơi quá…','Ổ rơm ơi, dê tới đây…','Dê cần cái gối…','Từ từ đã…','Ngáp cái cho đã…'],
 sick:['Khụ khụ…','Dê ốm rồi…','Mai là dê khoẻ liền…','Có bạn chăm là khoẻ…','Trán dê âm ấm nè…','Sổ mũi xíu thôi…','Cho dê xin chén cháo…','Ôm dê cái là hết liền…','Hôm nay dê được cưng nha…','Xoa đầu là mau khoẻ đó…','Lạnh quá, đắp chăn đi…','Uống thuốc giỏi có kẹo không…','Nằm xíu rồi chơi tiếp…','Bớt nóng rồi nè…','Giọng dê hơi khàn thôi…','Mai mình chơi bù nha…'],
 angry:['BE!!!','Lại họp nữa hả?!','Deadline chờ chút nha!','Tăng lương đi!','Chơi với dê trước đã!','Sửa lần thứ mười rồi đó!','Dê dỗi rồi, dỗ đi!','Từ từ thôi nào!','Chọc dê hoài nha!','Cuối tuần phải đi chơi!','Thưởng Tết đâu?!','Xoa đầu là dê hết dỗi!','Họp chi mà họp hoài!','Phồng má lên nè!','Dỗi một phút thôi đó!','Ai duyệt cái này vậy?!','Cho kẹo là dê huề!','Hừ hừ hừ!']};

const MORE={
 happy:['Uống miếng nước đi bạn!','Ngồi thẳng lưng lên nào!','Dê đang canh màn hình nè!','Chuột của bạn chạy nhanh ghê!','Hôm nay làm được nhiều việc chưa?','Cho dê nghe nhạc với!','Bàn làm việc gọn ghê!','Nhìn xa một chút cho đỡ mỏi mắt!'],
 tired:['Chớp mắt cái là hết ngày…','Đóng bớt cửa sổ đi, dê chóng mặt…','Ghế bạn êm không, cho dê ké…','Nghe tiếng gõ phím buồn ngủ ghê…','Dê sạc pin chút nha…'],
 sick:['Đeo khẩu trang cho chắc nha…','Nước ấm ngon ghê…','Mai chắc khoẻ hơn…','Cho dê mượn khăn choàng…'],
 angry:['Tắt bớt thông báo đi!','Mạng chậm như rùa!','Máy lại đòi cập nhật hả?!','Ai gửi file cuối bản mười hai vậy?!','Lưu bài chưa đó?!']};
const HOURS=[[5,['Chào buổi sáng!','Ăn sáng chưa đó?','Ngày mới, năng lượng mới!','Sáng nay trời đẹp không?']],[11,['Trưa rồi, đi ăn thôi!','Bữa nay ăn gì?','Nghỉ trưa chút nha!']],[14,['Chiều rồi, ráng chút nữa!','Trà chiều không bạn?','Buồn ngủ buổi chiều ghê!']],[17,['Tới giờ về chưa?','Hoàng hôn đẹp ghê!','Tối nay ăn món gì?']],[20,['Tối rồi, nghỉ tay thôi!','Hôm nay bạn giỏi lắm!','Mai làm tiếp cũng được mà!']],[23,['Khuya rồi, đi ngủ đi!','Thức khuya hại da lắm!','Trăng lên cao rồi kìa!']]];
const night=()=>{const h=new Date().getHours();return h>=18||h<6};
const chat=()=>{const h=(new Date().getHours()+19)%24;return st.mood==='happy'&&R()<.25?pick(HOURS.filter(q=>(q[0]+19)%24<=h).pop()[1]):pick(SAY[st.mood])};
const COMMON=Object.fromEntries(Object.keys(SAY).map(m=>[m,[...SAY[m],...MORE[m]]]));
const st={x:W*.5,y:H*.5,px:0,py:0,sp:0,seen:false,down:false,hold:0,charge:0,drag:false,
 idle:0,sleep:false,chew:false,chase:false,side:-1,gait:0,z:0,vz:0,dizzy:0,pet:0,petT:0,puzz:0,hover:false,
 animal:'goat',chosen:false,picking:false,mood:'happy',pickd:'auto',swap:false,size:.8,energy:100,temper:0,ill:0,t:0,blink:2,text:'',textT:0,cd:0,yawn:0,combo:0,home:false,kind:'follow',on:false,carry:false,hx:null,surf:null,sl:0,land:true,play:null,playT:3,hist:[],fresh:0,out:0,stay:0,back:false,far:false,toss:null,ct:0,cvx:0,cvy:0,qx:null,qy:0,gx:0,gy:0,fear:0,cs:'',csT:0,ka:0,kp:0,squint:0,hk:'happy',hs:0,hsT:0,swell:0,dgT:0,dgS:0,napT:0,roam:0,roamT:6,menu:false,grin:0,act:'',actT:0,next:3};
let P=[],todo=[],clicks=[],turns=[],lastDx=0,ax=st.x,ay=st.y;
const later=(t,f)=>todo.push({t:st.t+t,f});
const VAR={
 'Ơ!!':{happy:['Ơ!!','Dậy chơi thôi!','Giật cả mình!','Có cỏ hả?'],tired:['Hả hả?!','Dê có ngủ đâu…','Cho ngủ tiếp đi…','Mới nhắm mắt mà…'],angry:['Ai gọi?!','Để yên cho dê ngủ!','Đang mơ đẹp mà!','Lại gì nữa?!'],sick:['Hả… sáng rồi hả…','Đang mơ hết bệnh mà…','Khụ… ai đó…','Cho dê nằm thêm…']},
 'Chóng mặt quá…':{happy:['Quay vòng vòng vui ghê!','Sao có ba con trỏ vậy ta?','Hoa cả mắt luôn!'],tired:['Trời đất quay cuồng…','Lắc như ru ngủ…','Thôi dê nằm luôn…'],angry:['Trời đất xoay tròn!','Ê ê, từ từ!','Chọc dê hả?!'],sick:['Xoay mòng mòng…','Lắc nhẹ thôi nha…','Chóng mặt… khụ khụ…']},
 'Bay lênnn!':{happy:['Bay lênnn!','Tới mặt trăng luôn!','Cao nữa điii!'],tired:['Ơ… đang ngủ mà…','Bay thì bay…','Khỏi đi bộ…'],angry:['NÉM DÊ HẢ?!','Biết tay dêee!','Mà… cũng vui!'],sick:['Bay cho mau khoẻee…','Nhẹ thôiii… khụ…','Gió mát ghê…']},
 'Vèooo!':{happy:['Vèooo!','Siêu dê đây!','Phóng nàooo!'],tired:['Ơ ơ… từ từ…','Trôi đi đâu đây…','Oáp… bay hả…'],angry:['Ê!!! Ai cho ném?!','Dỗi rồi nhaaa!','Hừuuu!!!'],sick:['Khụuuu…','Rớt khăn chườm rồi…','Ối… bay luôn…']},
 'Bốp!':{happy:['Bốp!','Ui cha, vui ghê!','Trúng tường rồi!'],tired:['Ui…','Tường êm ghê…','Đụng gì rồi…'],angry:['Ai để tường ở đây?!','Hừ!','Bức tường này cứng ghê!'],sick:['Ui… thổi phù phù đi…','Khụ… trúng rồi…','Tường ơi né dê với…']},
 'Úi da…':{happy:['Úi da, chơi lại không?','Ê mông mà vui!','Thấy sao luôn!'],tired:['Úi da… nằm đây luôn…','Lần sau đỡ dê với…','Nằm đây êm ghê…'],angry:['Xoa mông dê đi!','Đền cục kẹo đi!','Dê méc sếp… à thôi!'],sick:['Úi da… thổi cho dê đi…','Dán miếng băng xinh xinh nha…','Êm mông rồi nè…']},
 'Hử?':{happy:['Hử?','Gọi dê hả?','Có quà hả?'],tired:['Hử… gì vậy…','Nói nhỏ thôi…','Chơi gì hả…'],angry:['Gì nữa?!','Nói lẹ đi!','Hỏi gì?!'],sick:['Dạ… khụ…','Dê nghe không rõ…','Hử… mệt quá…']},
 'Đi đâu đó?':{happy:['Đi đâu đó?','Muốn chơi gì nè?','Chọn đi, dê chờ!'],tired:['Chọn cái nào nhẹ thôi…','Cho dê nghỉ nha…','Chọn nhanh dê ngủ…'],angry:['Chọn lẹ đi!','Không họp đâu đó!','Lại bắt dê làm gì?!'],sick:['Có cháo không…','Cho dê nằm nha…','Đừng bắt dê chạy…']},
 'Xong rồi!':{happy:['Xong rồi!','Dê khoẻ ghê chưa!','Nhẹ hều à!','Nhờ có dê đó!'],tired:['Xong… nghỉ được chưa…','Xong rồi, giỏi ghê…','Thưởng dê giấc ngủ nha…','Việc cuối nha…'],angry:['Xong! Trả lương đi!','Thấy dê giỏi chưa!','Tự kéo lần sau đi!','Hừ, xong rồi đó!'],sick:['Xong… khụ khụ…','Dê giỏi không nè…','Cho dê nằm được chưa…','Ốm mà vẫn khoẻ ghê…']},
 'Dô ta!':{happy:['Dô ta!','Hây da!','Cố lên!','Một hai ba!','Sắp tới rồi!','Đẩy nè!'],tired:['Nặng quá…','Còn xa không…','Sắp tới rồi…','Ráng… chút nữa…'],angry:['Nặng mà kéo được!','Dê khoẻ lắm đó!','Hừ… hừ!','Kéo nè! Kéo nè!'],sick:['Khụ… nặng…','Dê đang ốm mà…','Từ từ mà tới…','Hây… da…']},
 'Chơi với dê đi!':{happy:['Chơi với dê đi!','Bạn làm gì đó?','Xoa đầu dê đi!','Uống nước chưa?','Dê nhớ bạn!','Có gì vui không?','Cho dê xem với!'],tired:['Bạn cũng mệt hả?','Nghỉ tay xíu nha…','Cho dê dựa chút…','Về chưa bạn ơi…','Pha dê ly cà phê…'],angry:['Sếp có ở đây không?!','Bạn đứng về phe dê nha!','Nghe dê kể chuyện nè!','Đừng làm thêm giờ nữa!'],sick:['Sờ trán dê coi…','Bạn có thuốc không…','Đứng xa xa cho khoẻ nha…','Bạn giữ sức khoẻ nha…']},
 'Lên nóc nhà!':{happy:['Lên nóc nhà!','Đáp chuẩn chưa!','Trên này mát ghê!','Dê là vua ở đây!'],tired:['Nằm đây luôn nha…','Leo xong nằm nghỉ…','Trên này yên tĩnh…'],angry:['Đừng ai lên đây!','Đứng đây hóng gió!','Chỗ này của dê!'],sick:['Leo chi cho mệt…','Gió lạnh quá…','Khụ… xuống sao đây…']},
 'Chào bạn!':{happy:['Chào bạn!','Be~','Nhìn dê nè!','Hế lô!','Chúc mừng năm mới!','Vẫy tay cái coi!'],tired:['Chào… oáp…','Dê thức rồi nè…'],angry:['Thấy dê dỗi dễ thương không!','Chào! Mà còn dỗi nha!'],sick:['Chào… khụ khụ…','Thấy bạn là khoẻ rồi…']},
 'Đi chơi thôi!':{happy:['Đi chơi thôi!','Ra ngoài xíu nha!','Dê đi chút về liền!','Coi nhà giùm dê nha!','Đi kiếm gì chơi đây!'],tired:['Đi bộ cho tỉnh ngủ…','Đi mua cà phê…','Lết ra ngoài chút…','Ngồi hoài mỏi lưng…'],angry:['Đi cho hạ hoả!','Tránh đường cho dê!','Đi tìm sếp nói chuyện!','Đi chơi cho vui!'],sick:['Đi mua thuốc…','Ra phơi nắng chút…','Đi khám bệnh đây…','Hít thở chút… khụ…']},
 'Về tới nhà!':{happy:['Về nhà rồi!','Nhà mình là nhất!','Cỏ nhà mình vẫn êm nhất!','Dê về rồi nè!'],tired:['Cuối cùng cũng về…','Đi hoài mỏi chân…','Nằm cái đã…','Giường ơi, dê về…'],angry:['Về nhà hết dỗi!','Gõ cửa nhớ đem quà!','Về nhà là nhất!','Nằm xíu là vui!'],sick:['Về nằm nghỉ thôi…','Đắp chăn đây…','Đi có chút mà mệt…','Nhà ấm hơn rồi…']},
 'Chạyyy!':{happy:['Chạyyy!','Đua không?','Bắt dê đi!'],angry:['TRÁNH RA!!!','Chạy cho bớt tức!','Đừng cản dê!']},
 'Vào!!!':{happy:['Vào!!!','Siêu phẩm!','Dê đá hay chưa!'],tired:['Vào rồi… nghỉ nha…','Đá một trái thôi…','Hết hơi rồi…'],angry:['Sút bay cục tức!','Đá xong hết dỗi!','Vô! Hừ!'],sick:['Đá nhẹ thôi… khụ…','Vào rồi… chóng mặt…','Dê làm khán giả thôi…']},
 'Ngon ghê!':{happy:['Ngon ghê!','Cỏ tươi quá!','Thêm miếng nữa!','No căng bụng!'],tired:['Có sức lại chút rồi…','Ăn xong buồn ngủ…','Bữa trưa trễ quá…'],angry:['Ăn cho hả giận!','Nhai nhai nhai!','No rồi, đỡ bực chút!'],sick:['Ăn vô thấy khoẻ…','Ráng ăn cho khoẻ…','Có cháo không…']},
 'Dưa ngọt lịm!':{happy:['Dưa ngọt lịm!','Dưa đỏ may mắn!','Mát ruột ghê!'],tired:['Mát… tỉnh ngủ chút…','Ngọt ghê, đỡ mệt…','Thêm miếng nữa thôi…']},
 'Hắt xì!':{happy:['Hắt xì!','Ắt xì! Ai nhắc dê vậy?','Hắt xì! Hihi!'],tired:['Hắt… xì…','Ắt xì… máy lạnh quá…'],angry:['HẮT XÌ!!!','Ắt xì! Ai nhắc dê đó?!'],sick:['Hắt xì… khụ khụ…','Ắt xì… hết khăn giấy rồi…']},
 'Lì xì!!!':{happy:['Lì xì!!!','Tiền vô như nước!','Dê giàu rồi!'],tired:['Lì xì… tỉnh liền…','Để dành trả tiền cà phê…','Có động lực chút rồi…'],angry:['Thưởng Tết phải vậy chứ!','Thôi, tạm tha!','Giờ mới chịu đưa!'],sick:['Có tiền mua thuốc rồi…','Lì xì… khoẻ hẳn ra…','Cảm ơn… khụ…']},
 'Tết đến rồi!':{happy:['Tết đến rồi!','Tùng dinh dinh!','Rộn ràng quá!'],angry:['Đánh cho hả giận!','Tùng! Nghỉ Tết đi!','Trống này thay cho lời nói!']},
 'Kho báu kìa!!!':['Kho báu kìa!!!','Dê tìm được kho báu!','Rương này đầy vàng luôn!'],
 'Vàng kìa!!!':{happy:['Vàng kìa!!!','Dê trúng mánh rồi!','Đào nữa đào mãi!'],angry:['Khỏi cần lương nữa!','Giàu rồi, nghỉ việc!','Của dê, đừng đụng!']},
 'Be be be!':{happy:['Be be be!','Nhảy đẹp không?','Lắc lư theo dê nè!']},
 'Không bắt được…':{happy:['Nó bay nhanh quá!','Bướm ơi quay lại!','Lần sau bắt được!'],tired:['Thôi, khỏi đuổi…','Bướm cũng khoẻ hơn dê…','Mỏi chân rồi…'],sick:['Dê chạy không nổi…','Bướm bay chậm thôi mà…','Nhìn thôi cũng được…']},
 'Bụp bụp!':{happy:['Bụp bụp!','Bể hết rồi!','Nữa đi, nữa đi!'],tired:['Bụp… thư giãn ghê…','Nhìn bong bóng buồn ngủ…','Hết rồi hả…']},
 'Hắt xì! Hoa đẹp ghê!':{happy:['Hắt xì! Hoa đẹp ghê!','Mùa xuân tới rồi!','Hoa rơi đầy đầu nè!'],tired:['Ngắm hoa đỡ mệt ghê…','Ước gì được nghỉ Tết…','Hắt xì… đẹp ghê…'],sick:['Hắt xì… dị ứng phấn hoa…','Hoa đẹp mà không ngửi được…','Tết này chắc nằm nhà…']},
 'Phù… mệt mà vui!':{happy:['Phù… mệt mà vui!','Hết hơi luôn!','Chạy đã quá!'],angry:['Phù… bớt tức rồi!','Hừ… mệt mà hả dạ!','Chạy nữa cũng được!']},
 'Á á á!!!':{happy:['Á á á!!!','Như tàu lượn!','Nhanh quá nhanh quá!','Nắm chặt vô!'],tired:['Ơ ơ… tỉnh ngủ luôn!','Từ từ… dê già rồi…','Say xe quá…'],angry:['DỪNG TAY LẠI!!!','Chóng mặt mà vui!','Á! Bay luôn!!!'],sick:['Vù vù vù…','Nhẹ tay… khụ khụ…','Nắm tay dê nha…']},
 'Chúc mừng năm mới!':{happy:['Chúc mừng năm mới!','Năm dê, vui hết cỡ!','Vạn sự như ý!'],tired:['Chúc mừng năm mới… oáp…','Năm mới ngủ nhiều hơn nha…'],angry:['Năm mới bớt họp nha!','Năm mới, tăng lương đi!'],sick:['Năm mới nhiều sức khoẻ… khụ…','Chúc bạn đừng ốm như dê…']},
 'Chạy theo nè!':{happy:['Chạy theo nè!','Đợi dê với!','Đi đâu dê theo đó!'],tired:['Đi chậm thôi nha…','Vừa đi vừa ngáp nha…'],angry:['Đi thì đi!','Đừng chạy lung tung!'],sick:['Dê đi theo… khụ…','Đợi dê… mệt quá…']},
 'Làm con trỏ nè!':{happy:['Làm con trỏ nè!','Bấm bằng sừng dê đi!'],tired:['Làm con trỏ… đừng rê nhiều…','Bấm nhẹ thôi…'],angry:['Bấm cho đúng vô!','Coi dê chỉ đường nè!'],sick:['Con trỏ sổ mũi nè…','Bấm nhẹ… khụ…']},
 'Về góc đây!':{happy:['Về góc đây!','Về nhà chơi thôi!'],tired:['Về nằm đây…','Được nghỉ rồi hả…'],angry:['Về ăn kẹo thôi!','Nhớ qua dỗ dê nha!'],sick:['Về dưỡng bệnh đây…','Cho dê về nằm…']},
 'Bay nào!':['Bay nào!','Lên mây luôn!','Yahooo!','Tết tới rồi bay thôi!','Lộn một vòng nè!'],
 'Hí hí!':['Hí hí!','Nhún nhún!','Chưa đủ đà!','Giữ lâu hơn đi!'],
 'Oáp… đang thiu thiu mà…':['Oáp… đang thiu thiu mà…','Sắp ngủ được rồi mà…','Đè êm ghê, đè tiếp đi…','Mới chợp mắt thôi…'],
 'Hả?! Tới giờ làm rồi hả?':['Hả?! Tới giờ làm rồi hả?','Dạ em đang làm đây sếp!','Trễ giờ rồi hả?!','Ai tắt báo thức vậy?!'],
 'Cho ngủ thêm 5 phút…':['Cho ngủ thêm 5 phút…','Thôi ngủ tiếp đây…','Hôm nay chưa phải thứ Hai…','Mơ thấy đang ăn cỏ mà…'],
 'Hứ! Suýt nữa thì nổ!':['Hứ! Suýt nữa thì nổ!','May cho bạn đó!','Dê nhịn đó nha!','Bớt giận rồi!'],
 'Khịt… hụt mất rồi…':['Khịt… hụt mất rồi…','Ủa, hết muốn rồi…','Ngứa mũi quá…','Khịt khịt…'],
 'HẮT XÌIII!!!':['HẮT XÌIII!!!','HẮT XÌ HƠI!!!','ẮT XÌÌÌ!!!'],
 'Khăn giấy đâu rồi…':['Khăn giấy đâu rồi…','Che miệng rồi mà vẫn to ghê…','Hắt xì xong nhẹ ghê…','Đỡ được một chút…'],
 'Hừ!!!':['Hừ!!!','Dê giận rồi đó!','Dỗ dê đi nè!'],
 'Dê ốm rồi…':['Dê ốm rồi…','Dê cần được cưng…','Chắc dê bị cảm rồi…'],
 'Be be!':['Be be!','Vui trở lại rồi nè!','Tết là phải vui!'],
 'Hừ! Nhớ đó!':['Hừ! Nhớ đó!','Lần sau nhớ đem kẹo!','Dê ghi sổ rồi nha!','Xin lỗi dê đi!'],
 'Cảm ơn… khụ khụ…':['Cảm ơn… khụ khụ…','Nằm xuống được rồi…','Nhẹ tay ghê, cảm ơn…'],
 'Oáp… tới nơi rồi hả?':['Oáp… tới nơi rồi hả?','Đang ngủ ngon mà…','Tới trạm cuối rồi hả…'],
 'Về nhà rồi!':['Về nhà rồi!','Tới nhà rồi nè!','Nhà êm ghê!'],
 'Lạnh quá…':['Lạnh quá…','Ôm dê cho ấm đi…','Ai tắt máy lạnh giùm…'],
 'Hứ!':['Hứ!','Hứ, không thèm!','Dỗi cho biết!'],
 'Cháo ấm bụng quá…':['Cháo ấm bụng quá…','Khoẻ hơn một chút rồi…','Cho dê thêm chén nữa…'],
 'Ú òa!!!':['Ú òa!!!','Hù!!!','Dê đây nè!'],
 'Hết deadline!':['Hết deadline!','Xé cho hả giận!','Báo cáo gì nữa!'],
 'Được nghỉ rồi!':['Được nghỉ rồi!','Sếp duyệt rồi!','Về ngủ thôi!']};
const say=(s,d=1.5)=>{const q=VAR[s];if(q)s=pick(q.length?q:q[st.mood]||SAY[st.mood]);said.push(s);if(said.length>14)said.shift();st.text=voice(st.animal,s);st.textT=d;S.bub.x=.4;S.bub.t=1};
const spawn=(n,f)=>{if(calm)n=Math.min(n,2);while(n--&&P.length<220)P.push(Object.assign({t:0,life:1,vx:0,vy:0,g:0,r:0,vr:0,s:6,drag:1},f()))};
const GAP=70;
const scale=()=>st.size*1.07*(st.swap?.62:1);
let nose={x:0,y:0},eyeP={x:0,y:0},crown={x:0,y:0},foot={x:0,y:0};

const petals=n=>spawn(n,()=>{const a=-PI/2+(R()-.5)*2.6,v=140+R()*260;return{k:'petal',x:crown.x,y:crown.y,vx:Math.cos(a)*v,vy:Math.sin(a)*v,g:330,drag:2,life:1.3+R()*.7,s:5+R()*5,r:R()*TAU,vr:(R()-.5)*9,c:pick(['#ff8fa8','#ff5f7f','#fff3d6','#ffd54a'])}});
const puff=(n,x,y,dx,col='#fff8e4')=>spawn(n,()=>({k:'puff',x,y,vx:dx*(40+R()*90),vy:-20-R()*40,drag:3,life:.5+R()*.4,s:4+R()*6,c:col}));
const hearts=n=>spawn(n,()=>({k:'heart',x:crown.x+(R()-.5)*40,y:crown.y,vx:(R()-.5)*30,vy:-50-R()*30,life:1.2,s:7+R()*4,c:'#e8294a'}));
const jump=v=>{if(st.z<1&&!calm){st.vz=v;st.z=1;S.sq.v-=v*.012;puff(4,foot.x,foot.y,0)}};
const flip=()=>{if(!calm)S.spin.t+=TAU};
const butt=()=>{S.lunge.t=-16;S.head.v+=7;S.sq.v+=3;later(.13,()=>{S.lunge.t=st.swap||st.home?34:GAP*1.33/scale()+6;S.head.v+=9});
 later(.22,()=>{S.lunge.t=0;S.sq.v+=7;const d=Math.sign(S.dir.x)||1;
  spawn(1,()=>({k:'ring',x:nose.x,y:nose.y,life:.4,s:16,c:'#c9142b'}));
  spawn(9,()=>{const a=R()*TAU,v=160+R()*200;return{k:'star',x:nose.x,y:nose.y,vx:Math.cos(a)*v,vy:Math.sin(a)*v,drag:4,life:.55,s:5+R()*4,r:R()*TAU,vr:8,c:pick(['#fff3d6','#ff7a1a','#c9142b'])}});})};
const wake=()=>{st.act='';st.actT=0;st.next=2.5+R()*2;if(st.sleep||st.chew){if(st.sleep){jump(330);S.ear.v-=14;say('Ơ!!',.9)}st.sleep=st.chew=false}st.idle=0};

const cough=n=>{for(let i=0;i<n;i++)later(i*.3,()=>{S.head.v+=8;S.sq.v+=4;S.ear.v+=5;S.open.v+=12;puff(2,nose.x,nose.y,Math.sign(S.dir.x)*1.2,'#f3f8fb')})};
function react(){
 const m=st.mood;
 if(m==='happy'){st.combo=(st.combo+1)%3;petals(12);jump(300+R()*60);S.ear.v-=9;S.tail.v+=20;hearts(st.combo?1:4);st.grin=1.1;S.open.v+=9;if(R()<.5)say(pick(SAY.happy))}
 else if(m==='tired'){S.sq.v+=4;S.headY.v+=90;S.ear.v+=5;puff(3,nose.x,nose.y,Math.sign(S.dir.x)*.6);if(R()<.4)st.yawn=1.3;say(pick(SAY.tired))}
 else if(m==='sick'){cough(2);say(pick(SAY.sick),1.9)}
 else{butt();say(pick(SAY.angry),1.2)}
}

const HOLD={
 happy:[['Chuẩn bị nè…','Nén lò xo…','Lấy đà nha…','Hai, ba…'],['Thả ra là bay!','Đủ đà rồi đó!','Căng lắm rồi!','Sẵn sàng phóng!']],
 tired:[['Mềm người quá…','Êm ghê…','Dê tan chảy rồi…','Nằm xíu nha…'],['Khò… khò…','Khò… cỏ ngon quá…','Zzz… đừng gọi dê…','Khò… sếp đi rồi hả…']],
 angry:[['Đừng có đè!','Dê phồng lên nè!','Nè nè nè!','Dê nóng rồi đó!'],['Sắp nổ rồi nha!!!','Căng phồng rồi!!!','Ba… hai… một…','Tránh xa ra!!!']],
 sick:[['Hắt…','Mũi ngứa…','Ơ… ơ…','Sắp…'],['Hắt… hắt…','Tới rồi… tới rồi…','Hắt… hắt… hắt…','Né ra… hắt…']]};
const burst=q=>{
 const m=st.hk,full=q>.8,s=scale(),d=Math.sign(S.dir.x)||1;st.hs=0;
 if(m==='happy'){jump(260+q*520);petals(4+q*14|0);S.tail.v+=20;if(full){flip();hearts(4);st.grin=1.6;say('Bay nào!',1)}else say('Hí hí!',.9);return}
 if(m==='tired'){
  if(!full){st.yawn=1.5;S.sq.v-=4;S.ear.v-=5;say('Oáp… đang thiu thiu mà…',1.6);return}
  st.energy=Math.min(100,st.energy+10);S.sq.v-=11;S.ear.v-=18;S.head.v-=8;jump(170);say('Hả?! Tới giờ làm rồi hả?',1.5);
  later(1.6,()=>{if(!st.down&&!st.carry){st.yawn=1.4;S.headY.v+=60;say('Cho ngủ thêm 5 phút…',1.7)}});return}
 if(m==='angry'){
  if(!full){S.sq.v+=5;puff(8,nose.x,nose.y,d*1.8);S.head.v+=8;say('Hứ! Suýt nữa thì nổ!',1.3);return}
  S.swell.v-=9;S.sq.v+=9;S.ear.v-=16;st.temper=Math.max(0,st.temper-60);say(pick(['BÙMMM!!!','HẾT GIẬN RỒI!!!','NHẸ CẢ NGƯỜI!!!','XẢ HƠI NÀO!!!','BEEEEE!!!']),1.6);
  const x=foot.x,y=foot.y-34*s;['#c9142b','#ff7a1a','#ffd65c'].forEach((c,i)=>later(i*.09,()=>spawn(1,()=>({k:'ring',x,y,life:.55,s:(20+i*16)*s,c}))));
  spawn(26,()=>{const a=R()*TAU,v=190+R()*280;return{k:'star',x,y,vx:Math.cos(a)*v,vy:Math.sin(a)*v,drag:3.4,life:.6+R()*.4,s:5+R()*6,r:R()*TAU,vr:9,c:pick(['#fff3d6','#ff7a1a','#c9142b','#ffd65c'])}});
  for(const k of[-1,1])puff(8,x,y,k*2.4);
  for(let i=0;i<3;i++)later(.7+i*.4,()=>{if(!st.down){S.sq.v+=3;puff(3,nose.x,nose.y,(Math.sign(S.dir.x)||1)*1.2)}});return}
 if(!full){S.head.v+=5;puff(2,nose.x,nose.y,d);say('Khịt… hụt mất rồi…',1.5);return}
 S.head.v+=24;S.sq.v+=11;S.ear.v-=20;S.open.v+=16;S.lunge.v-=300;jump(120);say('HẮT XÌIII!!!',1.3);
 puff(12,nose.x,nose.y,d*3,'#f3f8fb');spawn(10,()=>({k:'star',x:nose.x,y:nose.y,vx:d*(120+R()*300),vy:-90+R()*120,g:120,drag:1.8,life:.7,s:3+R()*3,r:R()*6,vr:8,c:'#fff3d6'}));
 later(.9,()=>{if(!st.down&&!st.carry)st.dizzy=1.1});later(1.6,()=>{if(!st.down&&!st.carry)say('Khăn giấy đâu rồi…',1.7)})};
const lift=()=>{st.carry=true;st.play=st.toss=null;st.sleep=st.chew=false;st.ct=0;st.cvx=st.cvy=0;st.qx=null;st.fear=0;st.cs='';st.csT=0;st.grab=true;S.sq.v-=6;S.ear.v-=10;document.documentElement.classList.add('hold')};
const LINES={
 look:['Ơ, đi đâu vậy?','Bế dê hả?','Ủa?','Chở dê đi chơi hả?','Tự nhiên nhẹ hẫng!','Dê biết bay hả?'],
 high:['Cao quá!','Giữ chắc nha!','Thấy cả thành phố!','Mây ở ngay đây nè!','Vẫy tay chào mây nè!','Nhà dê nhỏ xíu kìa!'],
 comfy:['Thích ghê!','Bế nữa đi!','Lơ lửng nè~','Êm như võng!','Ru dê đi~','Ở đây luôn nha!'],
 kick:['Thả ra!!!','Bỏ dê xuống!','Dỗi nha, dỗi nha!','Ai cho bế?!','Dê có chân mà!','Đếm tới ba đó!'],
 limp:['Zzz… ru dê hả…','Mềm nhũn rồi…','Chở dê về nhà đi…','Khò… nhẹ thôi…','Khỏi đi bộ, đỡ quá…'],
 ill:['Nhẹ tay thôi…','Dê đang ốm mà…','Chở dê đi bác sĩ hả…','Chóng mặt… khụ khụ…','Cho dê về nằm…'],
 bored:['Mỏi cổ quá!','Đổi dê bế bạn nha!','Bế gì lâu vậy?','Tê chân rồi!','Bạn không mỏi tay hả?','Dê muốn đi bộ!']};
const over=()=>Math.abs(st.x-S.x.x)<36*scale()&&st.y>S.y.x-(86+st.z)*scale()&&st.y<S.y.x+6-(st.play?.duck||0);
const near=()=>Math.hypot(st.x-crown.x,st.y-crown.y-26*scale())<34*scale();
export const move=(x,y)=>{
 if(st.picking){st.x=x;st.y=y;aim();return}
 const dx=x-st.x,dy=y-st.y;st.x=x;st.y=y;
 if(!st.seen){st.seen=true;return}
 const d=Math.hypot(dx,dy);if(d<.5)return;
 const ov=st.home&&over();document.documentElement.classList.toggle('grab',ov||st.carry);if(!st.home||ov||st.carry)wake();
 st.px+=dx;st.py+=dy;
 if(dx){const flipd=Math.sign(dx)!==Math.sign(lastDx),far=Math.abs(lastDx)>80;lastDx=flipd?dx:lastDx+dx;if(flipd&&far&&(st.home?st.carry:!st.down)){turns.push(st.t);turns=turns.filter(t=>st.t-t<.9);
   if(turns.length>=5&&st.dizzy<=0){st.dizzy=2.2;st.temper=Math.min(100,st.temper+10);turns=[];say('Chóng mặt quá…',1.8)}}}
 if(!st.swap&&!st.down&&near()){st.pet+=Math.min(d,14);if(st.pet>130){st.petT=1.1;st.pet=90;hearts(2);st.temper=Math.max(0,st.temper-20);st.ill=Math.max(0,st.ill-10);st.energy=Math.min(100,st.energy+4)}}
 if(st.down&&!st.drag&&Math.hypot(st.x-st.dx0,st.y-st.dy0)>9){st.drag=true;st.charge=0;if(st.home&&st.on)lift()}
};
const inMenu=()=>{const b=$('menu').getBoundingClientRect();return st.x>=b.left&&st.x<=b.right&&st.y>=b.top&&st.y<=b.bottom};
export const down=()=>{
 if(st.picking)return;
 st.seen=true;if(st.menu){if(!inMenu()&&performance.now()-seated>200)shut();return}
 st.on=!st.home||over();if(st.on)wake();
 st.down=true;st.hold=0;st.drag=false;st.dx0=st.x;st.dy0=st.y;if(st.on){S.sq.v+=4.5;S.ear.v+=4}
};
const area=()=>{const m=26*scale();if(!st.surf)return{lo:left()+m,hi:right()-m,y:floor(),l:0};const b=rect(st.surf);return{lo:b.left+Math.min(m,b.width/2-1),hi:b.right-Math.min(m,b.width/2-1),y:b.top+3,l:b.left}};
const den=()=>right()-66*scale();
const dropAt=(x,y)=>{
 st.stay=0;st.back=false;st.out=Math.max(st.out,35);
 st.surf=null;let top=floor();
 for(const id of rects.keys()){const b=rect(id);if(x>b.left-6&&x<b.right+6&&b.top>y-40&&b.top<top&&b.top>70*scale()){top=b.top;st.surf=id}}
 const a=area();st.hx=clamp(x,a.lo,a.hi)-a.l;st.sl=a.l;st.roam=0;st.roamT=6;st.land=true;};
export const up=()=>{
 if(!st.down)return;const held=st.charge,dr=st.drag;const ck=st.carry;st.down=st.drag=st.carry=false;st.charge=0;
 if(ck){document.documentElement.classList.remove('grab','hold');const vx=clamp(st.cvx*.9,-1700,1700),vy=clamp(st.cvy*.9,-1500,900),f=Math.hypot(vx,vy);
  st.toss={vx:f<140?0:vx,vy:f<140?0:vy,f,hits:0};st.cs='';if(f>650){say(vy<-300?'Bay lênnn!':'Vèooo!',1);if(Math.abs(vx)>420)flip()}return}
 if(dr){if(!st.home&&st.dgT>.5){st.grin=1.2;jump(190);say('Xong rồi!',1.2)}return}
 if(!st.on){S.ear.v-=6;return}
 if(held>.12){burst(held);return}
 clicks.push(st.t);clicks=clicks.filter(t=>st.t-t<1.6);const n=clicks.length;
 if(n>=4)st.temper=Math.min(100,st.temper+(n>5?20:10));
 if(n>=2&&clicks[n-1]-clicks[n-2]<.3&&n<4){jump(400);flip();return}
 react();
};
const save=()=>{localStorage.setItem('de-con-tro',JSON.stringify([st.pickd,st.kind,st.size,st.chosen?st.animal:null]));onState({kind:st.kind,mood:st.pickd,size:st.size,name:title(st.animal),picking:st.picking})};
const setAnimal=v=>{if(st.play?.k==='own')st.play=null;st.animal=v;for(const m in SAY)SAY[m]=[...COMMON[m],...ANIMALS[v].lines[m],...ANIMALS[v].lines[m]]};
const setMood=v=>{st.pickd=v;if(v!=='auto')go(v)};
export const chooseMood=v=>{if(v==='auto'){setAuto(st.pickd!=='auto');return}wake();setMood(v);save()};
const setAuto=on=>{wake();setMood(on?'auto':st.mood);S.sq.v+=4;say(on?'Dê tự đổi cảm xúc nha!':'Dê giữ nguyên vậy nha!',1.5);save()};
const go=m=>{if(m===st.mood)return;st.mood=m;S.sq.v+=4;S.ear.v-=6;
 if(m==='angry'){say('Hừ!!!',1.2);st.cd=0}else if(m==='tired'){st.yawn=1.4;say('Oáp…')}else if(m==='sick'){cough(2);say('Dê ốm rồi…',2)}else{petals(6);say('Be be!')}};
const KINDS=[['follow','Dê chạy theo','Chạy theo nè!'],['swap','Dê thay con trỏ','Làm con trỏ nè!'],['home','Nuôi dê','Về góc đây!']];
const setKind=v=>{st.kind=v;st.play=st.toss=null;st.carry=false;st.land=true;st.hx=den();st.out=st.stay=0;st.back=true;st.surf=null;st.swap=v==='swap';st.home=v==='home';st.chase=!st.home;st.roam=0;st.roamT=5;const k=document.documentElement.classList;k.remove('grab','hold')};
export const pickKind=v=>{shut();if(v===st.kind){save();return}st.down=st.drag=false;st.charge=0;wake();setKind(v);S.sq.v+=4;say(KINDS.find(k=>k[0]===v)[2],1.2);save()};
export const nextKind=()=>pickKind(KINDS[(KINDS.findIndex(k=>k[0]===st.kind)+1)%3][0]);
export const setSize=v=>{st.size=v;st.chase=!st.home;save()};
function shut(){st.menu=false;$('menu').hidden=true}
function buildMenu(){$('menu').innerHTML=KINDS.map(k=>`<button type="button" role="menuitemradio" data-k="${k[0]}">${voice(st.animal,k[1])}</button>`).join('')+'<button type="button" role="menuitem" id="menu-auto"></button><button type="button" role="menuitem" id="menu-animal">Đổi con giáp</button><div id="care"><button type="button" role="menuitem" data-p="grass">'+voice(st.animal,'Cho ăn cỏ')+'</button><button type="button" role="menuitem" data-p="ball">Chơi bóng</button><button type="button" role="menuitem" data-p="own">'+ANIMALS[st.animal].trick.label+'</button><button type="button" role="menuitem" data-p="lixi">Phát lì xì</button><button type="button" role="menuitem" data-p="soup" id="care-soup">'+voice(st.animal,'Nấu cháo cho dê')+'</button><button type="button" role="menuitem" data-p="any">Trò bất ngờ</button><button type="button" role="menuitem" id="menu-games">Chọn trò</button></div>';
 $('menu-auto').textContent=st.pickd==='auto'?'Tắt tự đổi cảm xúc':'Bật tự đổi cảm xúc';$('care').hidden=!st.home;$('care-soup').hidden=st.mood!=='sick';for(const b of $('menu').querySelectorAll('[data-k]'))b.setAttribute('aria-checked',b.dataset.k===st.kind);seat()}
const GAMES=[['own'],['ball','Chơi bóng'],['hide','Trốn tìm'],['zoom','Chạy vòng vòng'],['leap','Nhảy lên cửa sổ'],['butterfly','Đuổi bướm'],['tail','Đuổi đuôi'],['visit','Đến chỗ con trỏ'],['dance','Nhảy múa'],['drum','Đánh trống'],['bubbles','Bắt bong bóng'],['kite','Thả diều'],['brolly','Che ô'],['rain','Mưa hoa'],['firework','Pháo hoa'],['wish','Ước sao băng'],['lixi','Phát lì xì'],['dig','Đào vàng'],['chest','Mở rương'],['grass','Cho ăn cỏ'],['melon','Ăn dưa hấu'],['paper','Ăn deadline'],['soup','Nấu cháo cho dê'],['leave','Xin nghỉ ốm']];
const blocked=k=>{
 const a=area(),room=a.hi-a.lo;
 if(['hide','zoom'].includes(k)&&st.surf)return'Khi đứng dưới đất';
 if(k==='leap'&&!st.surf&&!perches().length)return'Khi có cửa sổ phù hợp';
 if(k==='wish'&&!night())return'Khi trời tối';
 if(['soup','leave'].includes(k)&&st.mood!=='sick')return'Khi bị ốm';
 if(room<=(k==='own'?(ANIMALS[st.animal].trick.wide?300:170)*scale():['ball','dance','kite'].includes(k)?170:0))return'Khi đứng chỗ rộng hơn';
 return''};
function buildGames(){$('menu').innerHTML='<button type="button" role="menuitem" id="menu-back">Quay lại</button><div id="games">'+GAMES.map(([k,label])=>{const why=blocked(k),name=k==='own'?ANIMALS[st.animal].trick.label:k==='leap'&&st.surf?'Nhảy xuống đất':voice(st.animal,label);return`<button type="button" role="menuitem" data-p="${k}"${why?' disabled':''}>${name}${why?`<small>${why}</small>`:''}</button>`}).join('')+'</div>';seat()}
$('menu').onclick=e=>{const b=e.target.closest('button');if(b?.id==='menu-games')buildGames();else if(b?.id==='menu-back')buildMenu();else if(b){shut();if(b.id==='menu-animal')openPicker();else if(b.id==='menu-auto')setAuto(st.pickd!=='auto');else if(b.dataset.p){play(b.dataset.p==='any'?choose():b.dataset.p,b.dataset.p==='leap'&&st.surf)}else pickKind(b.dataset.k)}};
addEventListener('contextmenu',e=>e.preventDefault());
export const rightDown=()=>{
 if(st.picking)return;
 if(st.menu){if(!inMenu()&&performance.now()-seated>200)shut();return}
 if(!st.home){st.puzz=1.4;say('Hử?',1.2);S.ear.v-=9;return}
 if(!over())return;
 wake();st.menu=true;st.down=st.drag=false;st.charge=0;if(!st.toss){ax=S.x.x;S.x.v=0}
 $('menu').hidden=false;buildMenu()};
let seated=0;
function seat(){
 seated=performance.now();
 const m=$('menu'),w=m.offsetWidth,h=m.offsetHeight,s=scale();
 let x=S.x.x-w/2;x=clamp(x,left()+8,right()-w-8);let y=S.y.x-92*s-h;if(y<8)y=Math.max(8,Math.min(S.y.x+12,bottom()-h-8));
 m.style.left=x+'px';m.style.top=y+'px'}
{const s=JSON.parse(localStorage.getItem('de-con-tro')||'null');if(s){if(ANIMALS[s[3]]){st.chosen=true;setAnimal(s[3])}st.size=s[2];setMood(s[0]);setKind(s[1])}else setKind('home')}

const mouth=()=>({x:S.x.x+S.dir.x*18*scale(),y:S.y.x-31*scale()});
const perches=()=>[...rects.keys()].filter(id=>{const b=rect(id);return id!==st.surf&&b.top>95*scale()&&b.top<bottom()-60&&b.right-b.left>120*scale()});
const POOL={
 happy:['ball','butterfly','grass','lixi','firework','melon','dance','tail','bubbles','dig','chest','rain','drum','zoom','hide','leap','leap','visit','visit'],
 tired:['grass','butterfly','melon','bubbles','rain','visit','leap'],
 sick:['soup','leave','leave','rain','butterfly'],
 angry:['paper','paper','ball','drum','dig','zoom','tail','leap']};
POOL.happy.push('kite','brolly','wish');POOL.tired.push('brolly','wish');POOL.sick.push('brolly');
const NEAR=['grass','butterfly','melon','bubbles','lixi','firework','rain','paper','soup','leave','dig','chest','tail','brolly','wish'];
const choose=()=>{
 const own=ANIMALS[st.animal].trick,pool=[...POOL[st.mood],...(own.moods.includes(st.mood)?['own','own','own','own']:[])].filter(k=>k!=='wish'||night()),near=k=>NEAR.includes(k)||(k==='own'&&!own.wide);
 if(st.stay>0){const q=pool.filter(k=>near(k)&&!st.hist.includes(k));if(q.length)return pick(q)}
 const wide=area().hi-area().lo>170,ok=k=>!st.hist.includes(k)&&(wide||!['ball','zoom','dance','kite'].includes(k))&&(k!=='own'||area().hi-area().lo>(own.wide?300:170)*scale())&&(!st.surf||!['zoom','hide'].includes(k))&&(k!=='leap'||st.surf||perches().length)&&(k!=='visit'||st.seen);
 if(st.surf&&R()<.5)return'leap';
 return pick(pool.filter(ok))||'butterfly'};
const trick=k=>TRICKS[k==='own'?st.animal:k];
const done=mood=>over_(st.play?.k==='own'?pick(ANIMALS[st.animal].trick.end):'',mood);
function play(k,down){
 if(!st.home||st.carry||st.toss)return;st.hist=[...st.hist,k].slice(-3);const a=area(),s=scale(),d=S.dir.x>0?1:-1;
 st.sleep=st.chew=false;st.idle=Math.min(st.idle,20);st.act='';st.actT=0;st.roam=0;
 const fit=(v,m=0)=>clamp(v,a.lo-m,a.hi+m);
 const g=st.play={k,t:0,x:S.x.x,y:a.y,go:S.x.x,eat:0,n:0,cd:0,vx:0,vz:0,z:0,life:1,r:0};
 if(['grass','paper','melon','drum','dig','chest','soup','leave'].includes(k)){let x=S.x.x+d*70*s;if(x>a.hi+16*s||x<a.lo-16*s)x=S.x.x-d*70*s;g.x=fit(x,16*s);g.left=1;if(k==='paper')say('Deadline hả?!',1.2)}
 if(k==='ball'){g.x=fit(S.x.x+d*60*s);g.z=150}
 if(k==='lixi'){g.x=S.x.x+d*18*s;g.z=230;g.d=d}
 if(k==='firework')S.ear.v-=10;
 if(k==='zoom'){g.fast=1;g.c0=S.x.x;g.d=d;say('Chạyyy!',1)}
 if(k==='hide')g.duck=0;
 const q=trick(k);if(q){g.al=a.l;g.ay=a.y;q.begin(g,a,s,d);if(k==='own')say(pick(ANIMALS[st.animal].trick.start),1.4)}
 if(k==='drum')g.sq=0;
 if(k==='leap'){const q=perches();g.to=st.surf&&(down||R()<.85||!q.length)?null:pick(q);const o=st.surf;st.surf=g.to;const b=area();st.surf=o;g.x1=g.to?mix(b.lo,b.hi,.2+R()*.6):clamp(S.x.x+(R()-.5)*300,b.lo,b.hi);g.from=o;g.x0=S.x.x;g.x=g.x1;g.y=b.y}
}
const over_=(txt,mood)=>{st.play=null;const a0=area();st.roam=clamp(S.x.x,a0.lo,a0.hi)-a0.l-st.hx;st.roamT=3+R()*3;if(mood){st.temper=Math.max(0,st.temper-30);st.ill=Math.max(0,st.ill-10)}st.playT=7+R()*8;if(txt)say(txt,1.4);if(mood){st.grin=1.4;S.tail.v+=20}};
function game(dt,a,s){
 const g=st.play;g.t+=dt;g.cd-=dt;const gx=S.x.x,own=trick(g.k);
 if(own){
  const mx=a.l-g.al,my=a.y-g.ay;g.al=a.l;g.ay=a.y;
  if(mx||my){for(const k of['x','px','p0','c0','x0','x1','far','fx','sx','out'])if(k in g&&g[k]!==undefined)g[k]+=mx;for(const k of['y','py','fy','sy'])if(k in g&&g[k]!==undefined)g[k]+=my;if(g.h){g.h.x0+=mx;g.h.x1+=mx;g.h.y0+=my;g.h.y1+=my}}
  own.run(g,dt,a,s);return}
 if(g.k==='grass'||g.k==='paper'||g.k==='melon'||g.k==='soup'){
  g.y=a.y-12*s;const sd=gx<g.x?-1:1;g.go=g.x+sd*21*s;const ready=Math.abs(gx-clamp(g.go,a.lo,a.hi))<7*s;
  if(ready&&g.t>.5){g.eat+=dt;g.left=Math.max(0,1-g.eat/2.4);if(g.cd<0){g.cd=.17;const m=g.k==='grass';spawn(2,()=>({k:'petal',x:g.x+(R()-.5)*10,y:a.y-14*s,vx:(R()-.5)*110,vy:-60-R()*70,g:330,life:.7,s:2.4+R()*2,r:R()*6,vr:6,c:m?pick(ANIMALS[st.animal].crumbs||['#7fae58','#a3c677']):g.k==='soup'?pick(['#fff6da','#8fb56a','#ffc46b']):g.k==='melon'?pick(['#ff5a5f','#ff7f7f','#3b2520']):'#fff'}))}
   if(g.left<=0){if(g.k==='soup'){st.ill=Math.max(0,st.ill-60);st.energy=Math.min(100,st.energy+12);hearts(3);over_('Cháo ấm bụng quá…')}else if(g.k!=='paper'){st.energy=Math.min(100,st.energy+18);hearts(2);jump(170);over_(g.k==='melon'?'Dưa ngọt lịm!':'Ngon ghê!',1)}else{st.temper=Math.max(0,st.temper-35);jump(150);over_('Hết deadline!',1)}}}
 }
 else if(g.k==='ball'){
  g.vz-=900*dt;g.z+=g.vz*dt;g.x+=g.vx*dt;g.vx*=Math.exp(-dt*.35);g.r+=g.vx*dt/(9*s);
  if(g.z<0){g.z=0;g.vz=g.vz<-60?-g.vz*.62:0}
  if(g.x<a.lo-6*s){g.x=a.lo-6*s;g.vx=Math.abs(g.vx)*.8}if(g.x>a.hi+6*s){g.x=a.hi+6*s;g.vx=-Math.abs(g.vx)*.8}
  g.y=a.y-(g.z+9)*s;const sd=gx<g.x?-1:1;g.go=g.n<5?g.x+sd*19*s:gx;
  if(g.n<5&&g.cd<0&&Math.abs(g.x-gx)<30*s&&g.z<46){g.n++;g.cd=.55;S.lunge.v+=170;S.head.v+=8;S.sq.v+=4;S.ear.v-=8;const wall=(-sd>0?a.hi-g.x:g.x-a.lo)<40*s;g.vx=(wall?sd:-sd)*(90+R()*110)*s;g.vz=330+R()*130;spawn(4,()=>({k:'star',x:g.x,y:g.y,vx:(R()-.5)*190,vy:-R()*150,drag:3,life:.45,s:4,r:R()*6,vr:7,c:'#fff3d6'}))}
  if(g.n>=5){g.life-=dt*.8;if(g.life<=0){jump(300);flip();petals(8);over_('Vào!!!',1)}}else if(g.t>14)g.n=5
 }
 else if(g.k==='butterfly'){
  g.c0??=gx;const c0={x:crown.x,y:crown.y},fx=S.x.x+Math.sin(g.t*1.5)*58*s,fy=a.y-(96+Math.sin(g.t*3.1)*17)*s,q=clamp((g.t-4)/.9,0,1)*(g.t<7.4?1:0);
  if(g.t<7.4){g.x=mix(fx,c0.x,q);g.y=mix(fy,c0.y+3*s,q)}else{g.x+=(120+g.t*8)*dt;g.y-=150*dt;g.life-=dt*.7}
  g.go=g.t<4?clamp(g.c0+Math.sin(g.t*1.5-.5)*40*s,a.lo,a.hi):gx;g.sit=q>.98;
  if(!g.n&&g.t>1.6){g.n=1;jump(300)}if(g.n===1&&g.t>2.9){g.n=2;jump(340)}
  if(g.n===2&&g.t>7.4){g.n=3;S.head.v+=15;S.sq.v+=6;S.ear.v-=14;puff(5,nose.x,nose.y,S.dir.x*2);say('Hắt xì!',1)}
  if(g.life<=0)over_('',1)
 }
 else if(g.k==='lixi'){
  g.z-=dt*78;g.x+=Math.sin(g.t*3.2)*34*s*dt;g.r=Math.sin(g.t*3.2)*.35;g.y=a.y-g.z*s;g.go=clamp(g.x-g.d*18*s,a.lo,a.hi);
  if(!g.n&&g.z<115){g.n=1;jump(300)}
  if(g.z<72){spawn(12,()=>{const q=-PI/2+(R()-.5)*2.2,v=130+R()*170;return{k:'coin',x:g.x,y:g.y,vx:Math.cos(q)*v,vy:Math.sin(q)*v,g:420,drag:1,life:1.3,s:4.5+R()*2,r:R()*6,vr:9}});hearts(3);st.ill=Math.max(0,st.ill-20);over_('Lì xì!!!',1)}
 }
 else if(g.k==='leave'){
  g.y=a.y-18*s;const sd=gx<g.x?-1:1;g.go=g.x+sd*46*s;if(!g.n&&g.t>.6){g.n=1;cough(2);say('Cho dê xin nghỉ…',1.8)}
  if(g.n===1&&g.t>2.7){g.n=2;S.ear.v-=12;spawn(1,()=>({k:'ring',x:g.x+3*s,y:a.y-13*s,life:.4,s:8,c:'#d3303c'}))}
  if(g.t>4.4){st.ill=Math.max(0,st.ill-25);jump(190);petals(8);hearts(2);over_('Được nghỉ rồi!',1)}
 }
 else if(g.k==='drum'){
  g.y=a.y-18*s;g.sq=Math.max(0,g.sq-dt*5);const sd=gx<g.x?-1:1;g.go=g.x+sd*43*s;
  if(Math.abs(gx-clamp(g.go,a.lo,a.hi))<8*s&&g.t>.5&&g.cd<0){g.n++;g.cd=g.n%3?.42:.75;g.sq=1;S.lunge.v+=260;S.head.v+=12;S.sq.v+=4;S.ear.v-=9;spawn(1,()=>({k:'ring',x:g.x,y:a.y-20*s,life:.4,s:12,c:'#ffd65c'}));say(g.n%3?'Tùng!':'Cắc!',.5);if(g.n>8){jump(300);petals(10);over_('Tết đến rồi!',1)}}
 }
 else if(g.k==='dig'){
  g.y=a.y;const sd=gx<g.x?-1:1;g.go=g.x+sd*20*s;
  if(Math.abs(gx-clamp(g.go,a.lo,a.hi))<7*s&&g.t>.4){g.eat+=dt;g.left=Math.min(1,g.eat/2);if(g.cd<0){g.cd=.09;S.sq.v+=.8;spawn(2,()=>({k:'puff',x:g.x,y:a.y-3,vx:sd*(50+R()*120),vy:-90-R()*90,g:420,drag:.6,life:.6,s:2+R()*3,c:pick(['#9c6a3f','#b98553','#7d5231'])}))}
   if(g.eat>2.3){spawn(9,()=>{const q=-PI/2+(R()-.5)*1.7,v=150+R()*150;return{k:'coin',x:g.x,y:a.y-6,vx:Math.cos(q)*v,vy:Math.sin(q)*v,g:420,drag:1,life:1.3,s:4+R()*2,r:R()*6,vr:9}});jump(320);over_('Vàng kìa!!!',1)}}
 }
 else if(g.k==='chest'){
  g.y=a.y;const sd=gx<g.x?-1:1;g.go=g.x+sd*37*s;
  if(Math.abs(gx-clamp(g.go,a.lo,a.hi))<7*s&&g.t>.4){g.eat+=dt;g.left=Math.min(1,g.eat/2);if(g.cd<0){g.cd=.09;S.sq.v+=.8;g.cd=.16;spawn(1,()=>({k:'star',x:g.x+(R()-.5)*30*s,y:a.y-22*s,vx:(R()-.5)*80,vy:-50-R()*50,life:.6,s:3+R()*2.4,r:R()*6,vr:6,c:'#ffd65c'}))}
   if(g.eat>2.3){spawn(9,()=>{const q=-PI/2+(R()-.5)*1.7,v=150+R()*150;return{k:'coin',x:g.x,y:a.y-6,vx:Math.cos(q)*v,vy:Math.sin(q)*v,g:420,drag:1,life:1.3,s:4+R()*2,r:R()*6,vr:9}});jump(320);over_('Kho báu kìa!!!',1)}}
 }
 else if(g.k==='dance'){
  g.x=S.x.x+Math.sin(g.t*4.8)*60*s;g.y=a.y-70*s;g.c0??=gx;g.go=clamp(g.c0+Math.sin(g.t*2.4)*34*s,a.lo,a.hi);st.grin=.3;
  if(g.cd<0){g.cd=.52;g.n++;jump(g.n%4?125:240);S.pitch.v+=(g.n%2?1:-1)*3.4;S.ear.v-=6;S.tail.v+=18;spawn(2,()=>({k:'note',x:crown.x+(R()-.5)*70,y:crown.y+R()*20,vx:(R()-.5)*50,vy:-55-R()*30,life:1.3,s:17+R()*7,c:pick(['#e2464f','#ff5f7f','#7c4bb0','#2f7d3b'])}))}
  if(g.t>5.4){jump(330);flip();over_('Be be be!',1)}
 }
 else if(g.k==='tail'){
  g.x=gx+((g.t/.2|0)%2?1:-1)*60*s;g.y=a.y-30*s;g.go=gx;S.tail.v+=dt*150;
  if(g.cd<0){g.cd=.2;puff(1,foot.x,foot.y,(R()-.5)*2);if(R()<.4)jump(90)}
  if(g.t>2.8){st.dizzy=1.7;over_('Không bắt được…')}
 }
 else if(g.k==='bubbles'){
  g.go=gx;g.x=crown.x;g.y=crown.y-40;if(g.t<5&&g.cd<0){g.cd=.32;spawn(1,()=>({k:'bub',x:clamp(S.x.x+(R()-.5)*230*s,10,W-10),y:a.y-6,vx:(R()-.5)*24,vy:-48-R()*30,drag:0,life:3.4,s:(6+R()*8)*s,r:R()*6}))}
  let near_=null,nd=1e9;for(const q of P)if(q.k==='bub'&&q.t<q.life){const v=Math.hypot(q.x-crown.x,q.y-crown.y);if(v<nd){nd=v;near_=q}}
  if(near_){g.x=near_.x;g.y=near_.y;g.go=clamp(near_.x,a.lo,a.hi);if(nd<26*s+near_.s){near_.t=near_.life;g.n++;S.ear.v-=5;spawn(1,()=>({k:'ring',x:near_.x,y:near_.y,life:.25,s:near_.s,c:'#d8f3ff'}))}else if(st.z<=0&&Math.abs(near_.x-gx)<24*s&&near_.y<crown.y&&near_.y>crown.y-75*s)jump(290)}
  if(g.t>7.5)over_('Bụp bụp!',1)
 }
 else if(g.k==='rain'){
  g.go=gx;g.x=gx+Math.sin(g.t*1.3)*70*s;g.y=a.y-180;
  if(g.t<4.6&&g.cd<0){g.cd=.07;spawn(1,()=>({k:'petal',x:S.x.x+(R()-.5)*330,y:a.y-220-R()*50,vx:-14+R()*34,vy:58+R()*26,drag:0,life:3,s:4+R()*4,r:R()*6,vr:(R()-.5)*5,c:pick(['#ff8fa8','#ffb3c4','#ffd54a','#fff3d6'])}))}
  if(!g.n&&g.t>2){g.n=1;jump(280)}
  if(g.t>5.6){S.head.v+=15;S.sq.v+=6;S.ear.v-=14;puff(5,nose.x,nose.y,S.dir.x*2);over_('Hắt xì! Hoa đẹp ghê!',1)}
 }
 else if(g.k==='zoom'){
  const e=clamp(g.c0+g.d*(g.n%2?-1:1)*430,a.lo,a.hi);g.go=g.n<4?e:g.c0;g.x=gx+Math.sign(g.go-gx)*80*s;g.y=a.y-30*s;
  if(g.cd<0){g.cd=.06;puff(1,foot.x,foot.y,-Math.sign(S.x.v))}
  if(Math.abs(g.go-gx)<14){g.n++;S.pitch.v-=5;if(g.n>4){st.energy=Math.max(0,st.energy-5);over_('Phù… mệt mà vui!',1)}}if(g.t>20)over_('')
 }
 else if(g.k==='hide'){
  const t=g.t,K=[[0,0],[.35,1],[1,1],[1.25,.55],[2.1,.55],[2.3,1],[2.9,1],[3.05,0]];let v=0;for(let i=1;i<K.length;i++)if(t<K[i][0]){const q=(t-K[i-1][0])/(K[i][0]-K[i-1][0]);v=mix(K[i-1][1],K[i][1],q*q*(3-2*q));break}
  g.duck=v*100*s;g.go=ax;g.x=t>1.1&&t<2.2?gx+Math.sin(t*9)*60*s:gx+(st.x-gx)*.3;g.y=a.y-60*s;
  if(g.n<2&&t>(g.n?2.4:.5)){g.n++;ax=S.x.x=mix(a.lo,a.hi,R());S.x.v=0;g.go=ax}
  if(t>3.05){jump(330);S.ear.v-=16;petals(8);over_('Ú òa!!!',1)}
 }
 else if(g.k==='visit'){
  g.x=st.x;g.y=st.y;g.go=clamp(st.x+(gx<st.x?-1:1)*34*s,a.lo,a.hi);
  if(Math.abs(g.go-gx)<8||g.t>7){jump(200);over_('',1);st.act='wave';st.actT=1.7;say('Chơi với dê đi!',1.8);st.roamT=4}
 }
 else if(g.k==='leap'){
  g.go=gx;if(g.to){st.surf=g.to;const b=area();st.surf=g.from??null;if(g.lx!==undefined)g.x1+=b.l-g.lx;g.lx=b.l;g.y1=b.y}else g.y1=floor();
  g.x=g.x1;g.y=g.y1;const T=.4;
  if(g.t<T)S.sq.x=mix(S.sq.x,.3,dt*12);
  else{if(!g.fly){g.fly=1;g.x0=gx;g.y0=a.y;S.sq.v-=9;puff(5,foot.x,foot.y,0);S.ear.v+=8}
   const D_=.5+Math.min(.35,Math.hypot(g.x1-g.x0,g.y1-g.y0)/1500),q=Math.min(1,(g.t-T)/D_),up_=Math.max(50,(g.y0-g.y1)*.35+60);
   g.fx=mix(g.x0,g.x1,q);g.fy=mix(g.y0,g.y1,q)-Math.sin(q*PI)*up_;
   if(q>=1){st.surf=g.to;const b=area();st.sl=b.l;st.hx=g.x1-b.l;ax=S.x.x=g.x1;S.y.x=b.y;S.sq.v+=8;S.ear.v+=8;puff(5,g.x1,b.y,0);st.fresh=1;over_(R()<.4?'Lên nóc nhà!':'')}}
 }
 else if(g.k==='firework'){
  g.x=S.x.x-(S.x.x>W/2?1:-1)*60*s;g.y=a.y-190;
  if(g.n<5&&g.t>.2+g.n*.75){const x=clamp(S.x.x+(R()-.5)*260,40,W-40),y=Math.max(50,a.y-160-R()*110),k=g.n++;
   spawn(1,()=>({k:'rocket',x,y:a.y-10,vy:(y-a.y)/.5,life:.5,s:3,drag:0,c:'#fff3d6'}));
   later(.5,()=>{const col=pick(['#ff5f7f','#ffd54a','#fff3d6','#ff8a3d','#7fd4c1']);spawn(22,()=>{const i=R()*TAU,v=95+R()*75;return{k:'spark',x,y,vx:Math.cos(i)*v,vy:Math.sin(i)*v,g:70,drag:1.5,life:1+R()*.4,s:2+R()*1.6,c:col}});if(st.home){S.ear.v-=k?5:14;if(!k)jump(180)}});
   if(k===1)say('Oaaa!',1.3)}
  if(g.t>5){jump(300);over_('Chúc mừng năm mới!',1)}
 }
}
const land=(x,top,g)=>{
 const s=scale(),hit=g.vy,far=Math.abs(g.vx);st.toss=null;dropAt(x,top);st.land=false;const a=area();ax=S.x.x=clamp(x,a.lo,a.hi);st.sl=a.l;S.y.x=ay=a.y;S.x.v=S.y.v=0;
 st.z=1;st.vz=hit>650?hit*.3/s:0;S.sq.v+=Math.min(13,2+hit*.009);S.ear.v+=9;S.sw.v*=.3;puff(3+Math.min(8,hit/140|0),x,a.y,(R()-.5)*3);
 if(!st.surf)st.roam=clamp(g.vx*.16,-220,220);
 if(!st.surf&&Math.abs(x-den())<64*s){st.stay=18;st.hx=den();st.roam=0}
 later(.4,()=>{if(st.carry||st.toss||!st.home)return;const m=st.mood;
  if(hit>1250){st.dizzy=1.3;say('Úi da…',1.3)}
  else if(m==='angry')say('Hừ! Nhớ đó!',1.4);else if(m==='sick')say('Cảm ơn… khụ khụ…',1.5);else if(m==='tired')say('Oáp… tới nơi rồi hả?',1.5);
  else if(g.f>650){st.grin=1.4;jump(220);hearts(2);say(pick(['Chơi lại đi!','Vui quá, nữa đi!','Như đi công viên!','Ném cao hơn đi!','Dê bay được rồi!']),1.5)}
  else{st.grin=1;hearts(1);S.tail.v+=20;say(st.stay>0?'Về nhà rồi!':pick(['Cảm ơn nha!','Hạ cánh êm ghê!','Chỗ này được đó!','Đất liền đây rồi!','Tới nơi an toàn!']),1.4)}})};
const fall=(dt,s)=>{
 const g=st.toss,y0=S.y.x;g.vy+=1550*dt;let x=S.x.x+g.vx*dt,y=y0+g.vy*dt;
 if(x<left()+22*s||x>right()-22*s){x=clamp(x,left()+22*s,right()-22*s);g.vx*=-.55;S.sq.v+=6;S.ear.v+=10;puff(4,x,y-30*s,0);if(!g.hits++)say('Bốp!',.8)}
 if(y<84*s&&g.vy<0){y=84*s;g.vy=60;S.sq.v+=6}
 S.x.x=ax=x;S.y.x=ay=y;S.x.v=S.y.v=0;st.z=st.vz=0;st.ka=6;st.kp+=dt*17;
 if(g.vy>0){let top=y>=floor()?floor():null;for(const id of rects.keys()){const b=rect(id);if(x>b.left-4&&x<b.right+4&&y0<=b.top+8&&y>=b.top&&b.top>70*s)top=Math.min(top??1e9,b.top)}if(top!==null)land(x,top,g)}};
const held_=(dt,s)=>{
 if(st.qx===null){st.qx=st.x;st.qy=st.y}
 const q=1-Math.exp(-dt*17),ox=st.cvx,oy=st.cvy;st.cvx=mix(ox,(st.x-st.qx)/dt,q);st.cvy=mix(oy,(st.y-st.qy)/dt,q);st.qx=st.x;st.qy=st.y;
 const d=S.dir.x<0?-1:1,ddx=st.cvx-ox,ddy=st.cvy-oy;S.sw.v+=ddx*.0052*d;S.sq.v-=ddy*.0016;S.ear.v+=ddy*.007+Math.abs(ddx)*.003;S.beard.v-=ddx*.012*d;S.tail.v+=ddx*.004;
 st.gx*=Math.exp(-dt*13);st.gy*=Math.exp(-dt*13);
 st.ct+=dt;const sp=Math.hypot(st.cvx,st.cvy);st.fear=Math.max(st.fear-dt*1.1,clamp((sp-650)/700,0,1));
 const m=st.mood,cs=st.fear>.25?'fear':m==='angry'?'kick':m==='sick'?'ill':m==='tired'?'limp':st.ct>20?'bored':st.y<H*.26?'high':st.ct>1.5?'comfy':'look';
 st.csT-=dt;if(cs!==st.cs||st.csT<0){if(cs!==st.cs||R()<.7)say(cs==='fear'?'Á á á!!!':pick(LINES[cs]),cs==='fear'?1:1.7);st.csT=cs==='fear'?1.4:3.2;st.cs=cs}
 const A={look:[2.5,6],fear:[8,20],high:[2,9],comfy:[3.4,3.6],kick:[8,17],limp:[.7,2],ill:[1,3],bored:[5.5,11]}[cs];st.ka=mix(st.ka,A[0],dt*9);st.kp+=dt*A[1];
 if(cs==='kick'||cs==='bored')S.sw.v+=Math.sin(st.kp*.5)*dt*9;if(cs==='comfy')S.sw.v+=Math.sin(st.t*4.2)*dt*4;
 if(st.cd<0.02){if(cs==='comfy'){hearts(1);st.cd=1.3}else if(cs==='fear'&&m!=='happy'){spawn(2,()=>({k:'drop',x:crown.x+(R()-.5)*34*s,y:crown.y+8*s,vx:(R()-.5)*120-st.cvx*.1,vy:-70,g:320,life:.7,s:3*s}));st.cd=.3}else if(cs==='limp'){spawn(1,()=>({k:'z',x:crown.x+16*s,y:crown.y,vx:14,vy:-26,life:2,s:12}));st.cd=1.1}}
 st.z=st.vz=0;ax=S.x.x;ay=S.y.x;S.x.v=S.y.v=0};
function brain(dt){
 st.t+=dt;st.idle+=dt;
 for(const q of todo)if(q.t<=st.t){q.f();q.dead=1}todo=todo.filter(q=>!q.dead);
 const sp=Math.hypot(st.px,st.py)/Math.max(dt,.001);st.sp=mix(st.sp,sp,1-Math.exp(-dt*14));const vx=st.px/Math.max(dt,.001);st.px=st.py=0;
 st.pet=Math.max(0,st.pet-dt*60);
 for(const k of['petT','dizzy','puzz','yawn','textT','grin','actT'])st[k]=Math.max(0,st[k]-dt);
 if(st.down&&!st.drag&&st.on&&!st.play?.fly&&st.play?.duck===undefined){st.hold+=dt;if(st.hold>.2&&!st.charge){st.hk=st.mood;st.hs=0;st.play=null;st.roam=st.home?S.x.x-area().l-st.hx:0}if(st.hold>.2)st.charge=Math.min(1,(st.hold-.2)/1.1)}
 st.temper=Math.max(0,st.temper-dt*8);
 st.ill=clamp(st.ill+dt*(st.sleep?-6:st.mood==='sick'?-2:st.mood==='tired'?.7:-1.5),0,100);
 st.energy=clamp(st.energy+(st.home?dt*(st.sleep?5:-(.08+(st.play?.4:0)+S.run.x*.3)):st.idle>2?dt*(st.sleep?14:4):-dt*Math.min(st.sp/1000,1)),0,100);
 if(st.pickd==='auto'){let m=st.mood;
  if(st.temper>62)m='angry';else if(st.ill>60||(m==='sick'&&st.ill>15))m='sick';else if(m==='angry'&&st.temper>40)m='angry';
  else if(st.energy<15)m='tired';else if(!(m==='tired'&&st.energy<45))m='happy';go(m)}
 if(st.play)st.chew=false;else if(st.idle>6&&!st.sleep)st.chew=!st.home;
 const nap=st.home&&st.pickd==='auto',tuck=st.home&&!st.carry&&!st.toss&&(nap?st.energy<30:st.idle>45);
 if(tuck&&st.stay<=0)st.out=0;
 if(st.carry&&st.fear>.4)st.temper=Math.min(100,st.temper+dt*12);
 if(st.home&&st.sleep&&(nap?st.energy>92:st.t-st.napT>35)){st.sleep=false;st.idle=0;st.yawn=1.3}
 if(st.menu)st.idle=Math.min(st.idle,1);
 if((st.home?tuck&&st.stay>0&&Math.abs(S.x.v)<12:st.idle>12)&&!st.sleep&&!st.play){st.napT=st.t;st.sleep=true;st.chew=false}
 if(st.actT<=0)st.act='';
 st.next-=dt;
 if(!calm&&st.next<0&&!st.act&&!st.play&&!st.carry&&!st.toss&&!(st.home&&S.run.x>.15)&&st.idle>1.2&&!st.sleep&&!st.down&&st.textT<=0){
  const a=st.act=st.home&&st.mood!=='sick'&&R()<(st.mood==='happy'?.25:.45)?pick(['sniff','stretch']):pick({happy:['tilt','wag','wag','wave','hop','hop','hum','hum','sneeze'],tired:['tilt','stretch','sneeze','yawn'],angry:['stomp','huff','huff','tilt'],sick:['cough','sneeze','shiver','tilt']}[st.mood]);
  st.actT={tilt:1.8,wag:1.5,wave:1.7,sneeze:1.3,hop:1.5,hum:2.2,yawn:1.3,stomp:1.4,huff:1.3,sniff:1.7,stretch:1.5,cough:1.4,shiver:1.8}[a];st.next=st.actT+4+R()*4;if(R()<.3&&['tilt','wag','hop','hum','stomp','sniff'].includes(a))say(chat(),1.7);
  if(a==='sniff')for(let i=0;i<4;i++)later(.45+i*.28,()=>{if(st.act==='sniff'){S.head.v+=3.2;puff(1,nose.x,nose.y+4,Math.sign(S.dir.x)*.5)}});
  if(a==='stretch')later(1,()=>{if(st.act==='stretch'){S.sq.v-=5;S.tail.v+=16}});
  if(a==='cough'){cough(3);if(R()<.6)say(pick(SAY.sick),1.8)}
  if(a==='shiver')say('Lạnh quá…',1.5);
  if(a==='wag'){st.grin=1.4;jump(130);later(.35,()=>jump(130))}
  if(a==='hop'){st.grin=1.5;for(let i=0;i<3;i++)later(.1+i*.42,()=>{if(st.act!=='hop')return;jump(150);S.tail.v+=12;if(i===2)petals(5)})}
  if(a==='hum'){st.grin=2.2;for(let i=0;i<4;i++)later(.1+i*.5,()=>{if(st.act==='hum'){S.ear.v-=5;spawn(1,()=>({k:'note',x:crown.x+(R()-.5)*40,y:crown.y,vx:(R()-.5)*40,vy:-50-R()*25,life:1.2,s:15+R()*5,c:pick(['#e2464f','#ff5f7f','#7c4bb0','#2f7d3b'])}))}})}
  if(a==='wave'){st.grin=.9;say('Chào bạn!',1.3)}
  if(a==='yawn')st.yawn=1.3;
  if(a==='sneeze')later(.75,()=>{if(st.act!=='sneeze')return;S.head.v+=16;S.sq.v+=7;S.ear.v-=16;puff(7,nose.x,nose.y,Math.sign(S.dir.x)*2);say('Hắt xì!',.9)});
  if(a==='huff')later(.5,()=>{if(st.act!=='huff')return;puff(6,nose.x,nose.y,Math.sign(S.dir.x)*1.6);S.sq.v+=4;say('Hứ!',.9)});
  if(a==='stomp')for(let i=0;i<4;i++)later(.2+i*.3,()=>{if(st.act==='stomp'){S.sq.v+=2.6;S.ear.v-=4;puff(2,foot.x+Math.sign(S.dir.x)*12*scale(),foot.y,Math.sign(S.dir.x))}})}
 const act=st.act,pl=st.play,eat=!!pl&&pl.eat>0;
 let sum=0;for(const k in w){w[k]=mix(w[k],k===st.mood?1:0,1-Math.exp(-dt*5));sum+=w[k]}
 const m={};for(const k in MOOD.happy)m[k]=(w.happy*MOOD.happy[k]+w.tired*MOOD.tired[k]+w.angry*MOOD.angry[k]+w.sick*MOOD.sick[k])/sum;

 const s=scale();
 if(!st.swap){
  if(st.home){
   if(st.carry)held_(dt,s);else if(st.toss)fall(dt,s);
   else{
    let a=area();if(st.surf&&(a.y<70*s||a.y>bottom()+4)){dropAt(S.x.x,bottom()-60);a=area()}
    if(st.land){st.land=false;st.z=Math.max(1,(a.y-S.y.x)/s);st.vz=0;ax=S.x.x;st.sl=a.l}
    const mv=a.l-st.sl;st.sl=a.l;ax+=mv;S.x.x+=mv;S.y.x=ay=a.y;S.y.v=0;
    if(!st.sleep){
     if(st.stay>0){st.stay-=dt;if(st.stay<=0){st.out=90+R()*60;st.roamT=0;st.far=true;st.playT=10+R()*5;if(!st.play)say('Đi chơi thôi!',1.3)}}
     else if(st.back){if(!st.play&&!st.menu){
      if(st.surf)play('leap',1);
      else{st.hx=den();st.roam=0;if(Math.abs(S.x.x-den())<6){st.back=false;st.stay=28+R()*22;st.roamT=7;st.playT=6+R()*5;st.act='';S.tail.v+=20;say('Về tới nhà!',1.5)}}}}
     else if((st.out-=dt)<0)st.back=true}
    st.roamT-=dt;if(st.roamT<0&&!st.back&&!st.sleep&&!st.act&&!st.play&&!st.menu&&!calm){st.roamT=6+R()*6;{let to=st.stay>0&&!st.surf?den()-R()*46*s:mix(a.lo,a.hi,R());if(st.far&&!st.surf&&st.stay<=0){st.far=false;to=mix(a.lo,a.hi,R()*.5)}else if(st.stay<=0&&a.hi-a.lo>400&&Math.abs(to-S.x.x)<120)to=mix(a.lo,a.hi,R());st.roam=to-a.l-st.hx;st.skip=w.happy>.6&&R()<.45}}
    if(st.skip&&st.z<=0&&Math.abs(S.x.v)>40&&R()<dt*2.2)jump(150)
    if(!calm&&!st.play&&!st.sleep&&!st.menu&&!st.down&&!st.back&&(st.playT-=dt)<0){play(choose())}
    if(st.play&&!st.menu)game(dt,a,s);if(st.fresh){st.fresh=0;a=area()}
    if(st.play?.duck!==undefined)S.y.x=ay=a.y+st.play.duck;
    const g=st.play?st.play.go:null,tx=clamp(g??a.l+st.hx+st.roam,a.lo,a.hi),q=tx-ax,v=(g!=null?(st.play.fast?540:210)*s:Math.abs(q)>620?300*s:(w.angry>.5?125:88)*s)*(w.tired+w.sick>.5?.6:1)*dt;
    if(!st.sleep&&!st.menu&&!st.charge)ax=clamp(ax+clamp(q,-v,v),a.lo-2,a.hi+2);
    if(st.play?.fly){ax=S.x.x=st.play.fx;S.x.v=0;S.y.x=ay=st.play.fy}}
   const f=st.play?st.play:st,o=f.x-S.x.x;if(!st.seen&&!st.play)st.side=S.x.x>W/2?1:-1;else if(!st.carry&&!st.toss&&Math.abs(o)>(st.play?6:30)*s)st.side=o>0?-1:1;
  }else if(st.seen&&!st.menu){
   const off=st.x-S.x.x;if(st.chase&&Math.abs(off)>24*s)st.side=off>0?-1:1;
   if(st.drag&&Math.abs(vx)>90)st.side=vx>0?-1:1;
   const reach=55*s+(st.drag?28:GAP);if(st.x+st.side*reach<30*s)st.side=1;if(st.x+st.side*reach>W-30*s)st.side=-1;
   const gx=clamp(st.x+st.side*reach,30*s,W-30*s),gy=clamp(st.y+46*s,84*s,H-6),d=Math.hypot(gx-ax,gy-ay);
   const front=(S.x.x-st.x)*st.side>0&&Math.hypot(st.x-crown.x,st.y-crown.y-26*s)<33*s+GAP;
   if(d>(st.drag?8:st.idle>1.2?12*s:58*s)&&(st.drag||st.idle>1.2||!front))st.chase=true;
   if(st.chase){ax=gx;ay=gy;if(Math.hypot(gx-S.x.x,gy-S.y.x)<3&&Math.hypot(S.x.v,S.y.v)<20)st.chase=false}
  }
  S.x.t=ax;S.y.t=ay;
  for(const q of[S.x,S.y]){q.k=st.home?260:m.k;q.d=2*(calm?1:.88)*Math.sqrt(q.k)}
 }
 const v=Math.hypot(S.x.v,S.y.v),gv=st.swap?st.sp:v;
 S.run.t=st.carry||st.toss?0:st.play?.gait??clamp(gv/((st.home?90:260)*s),0,1);
 st.gait+=dt*(st.play?.gait?st.play.gait*15:clamp(gv/(9*s),0,26))*((st.swap?vx:S.x.v)*S.dir.x<0?-1:1);
 if(st.swap)S.dir.t=-1;
 else if((st.home?Math.abs(S.x.v)>14:v>50&&Math.abs(S.x.v)>30)&&!st.carry)S.dir.t=Math.sign(S.x.v);
 else if((st.seen||st.home)&&!st.chase)S.dir.t=-st.side;
 const lead=st.swap?clamp(-vx/2600,-.45,.45):clamp(S.x.v*Math.sign(S.dir.x)/2600,-.3,.4);
 if(gv>1100*Math.sqrt(s)){if(R()<dt*30)puff(1,foot.x,foot.y,-Math.sign(S.dir.x))}

 const dg=st.drag&&!st.home,hop=S.run.x*Math.abs(Math.sin(st.gait))*3,slp=st.sleep?1:0,br=Math.sin(st.t*(slp?1.7:w.angry>.5?7:w.tired+w.sick>.5?2:3));
 S.lie.t=slp;
 S.sq.t=st.charge*.3+(act==='stretch'&&st.actT>.5?.17:0)+br*.022+(st.petT>0?.06:0);
 S.pitch.t=(act==='stretch'&&st.actT>.5?.2:0)+(act==='sniff'?.1:0)+(st.carry?-.62:st.toss?-.12:lead)+(dg?(st.swap?-.17:.15)+Math.sin(st.t*21)*.025:0)-clamp(st.vz/1800,-.2,.2);
 S.head.t=m.head+lead*.4+hop*.012+(slp?.5:0)+(st.chew?.18+Math.sin(st.t*3)*.05:0)+(st.puzz>0?-.42:0)+(st.dizzy>0?Math.sin(st.t*9)*.24:0)+(st.petT>0?-.16:0)+(st.carry?.56+(st.cs==='limp'?.22:0):0)+(dg?(st.swap?-.12:.1):0)+(st.hover?-.1:0)-(st.yawn>0?.3:0)+(act==='tilt'?-.3*Math.sign(Math.sin(st.actT*3.4)):0)+(act==='sneeze'&&st.actT>.55?-.5:0)+(act==='hum'?Math.sin(st.t*7)*.16:0)+(act==='sniff'?.42:0)+(act==='stretch'&&st.actT>.5?-.2:0)+(eat?.3+Math.sin(st.t*13)*.09:0)+(pl&&pl.k==='firework'?-.28:0);
 S.headY.t=m.headY*.6+slp*1+st.charge*4+hop*.7+br*.8;
 S.ear.t=m.ear+(st.hover?-.5:0)+(slp?.5:0)+S.run.x*.35+(st.puzz>0?-.5:0);
 S.ear.v+=(-S.head.v*2-st.vz*.012+(R()<dt*.35?-160*dt*4:0))*dt*8;
 S.beard.t=clamp(-S.x.v*Math.sign(S.dir.x)/700-(st.swap?-vx/1400:0),-1.1,1.1)+Math.sin(st.t*2)*.05;
 S.tail.t=Math.sin(st.t*(act==='wag'||st.petT>0||st.grin>0?26:8+S.run.x*8))*(act==='wag'||st.petT>0?.8:.5)*m.tail*(1-slp);
 S.puff.t=(st.dizzy>0?0:w.angry*.75)+(act==='huff'&&st.actT>.8?.5:0)+st.charge*.8;S.wet.t=st.petT>0?0:w.sick*.35;S.paw.t=act==='wave'?1:st.play?.paw>0?.7:0;
 st.blink-=dt;if(st.blink<-.11)st.blink=1.6+R()*3.4;
 S.lid.t=slp||st.petT>0||(st.grin>0&&S.joy.x>.5)||(act==='sneeze'&&st.actT<.65&&st.actT>.2)?0:act==='tilt'?Math.max(m.lid,.8):st.yawn>0?.1:st.blink<0?0:st.hover||st.puzz>0?1:m.lid;
 S.brow.t=m.brow+(st.puzz>0?-.3:0);S.smile.t=st.petT>0?1:m.smile;S.red.t=m.red;S.joy.t=st.petT>0?1:m.joy;
 S.open.t=st.yawn>0?Math.min(1,st.yawn*1.6):eat?.34+Math.sin(st.t*15)*.34:st.chew?.22+Math.sin(st.t*11)*.2:st.textT>.5&&!slp?.35+Math.sin(st.t*15)*.2:st.charge*.1;
 if(st.play?.open!==undefined)S.open.t=st.play.open;
 st.squint=0;S.sw.d=2*(st.carry?z||.13:.6)*Math.sqrt(S.sw.k);
 if(st.carry){const e=st.cs;
  if(e==='fear'&&st.mood==='happy'){S.lid.t=1;S.open.t=.8+Math.sin(st.t*26)*.2;S.ear.t=.7;S.brow.t=-.2;S.smile.t=1}
  else if(e==='fear'){st.squint=1;S.open.t=.8+Math.sin(st.t*26)*.2;S.ear.t=.7;S.brow.t=-.5;S.smile.t=-1}
  else if(e==='high'){S.lid.t=1;S.brow.t=-.15;S.smile.t=.8;S.open.t=.4;S.ear.t=.4}
  else if(e==='comfy'){S.lid.t=0;S.joy.t=S.smile.t=1;S.tail.t=Math.sin(st.t*22)*.8;S.ear.t=-.3+Math.sin(st.t*4.2)*.15}
  else if(e==='bored'){S.brow.t=.1;S.lid.t=.8;S.smile.t=0;S.puff.t=.4}
  else if(e==='limp'){S.lid.t=0;S.joy.t=0;S.ear.t=.95}
  else if(e==='look'){S.lid.t=1;S.brow.t=-.3;S.open.t=.35}}
 if(st.toss&&Math.abs(st.toss.vy)+Math.abs(st.toss.vx)>700&&S.joy.x<.5)st.squint=1;
 if(dg){st.dgT+=dt;st.dgS-=dt;S.lid.t=Math.min(S.lid.t,.85);S.brow.t=.2;S.puff.t=.55;S.smile.t=.6;S.paw.t=st.swap?.8:0;if(st.sp>900)st.squint=1;
  if(st.dgT>.35&&st.dgS<0){st.dgS=1.5+R();say('Dô ta!',.9)}
  if(R()<dt*3.2)spawn(1,()=>({k:'drop',x:crown.x+(R()-.5)*30*s,y:crown.y+6*s,vx:-Math.sign(S.dir.x)*(30+R()*50),vy:-60,g:300,life:.7,s:2.8*s}));
  if(!st.swap&&v>90&&R()<dt*16)puff(1,foot.x-Math.sign(S.dir.x)*12*s,foot.y,-Math.sign(S.dir.x))}
 else st.dgT=0;
 const q=st.charge,hk=st.hk;S.swell.t=0;
 if(q>0){
  const lv=q>=1?2:q>.12?1:0;st.hsT-=dt;if(lv&&(lv!==st.hs||(lv===2&&st.hsT<0))){st.hs=lv;st.hsT=2.6;say(pick(HOLD[hk][lv-1]),1.8)}
  if(hk==='happy'){S.lid.t=1;S.joy.t=0;S.smile.t=1;S.ear.t=-.35*q;S.tail.t=Math.sin(st.t*30)*.9;S.puff.t=q*.4}
  else if(hk==='tired'){S.sq.t=q*.4;S.headY.t=m.headY*.6+q*11;S.head.t=m.head+q*.16+Math.sin(st.t*1.7)*.04;S.lid.t=Math.max(0,m.lid*(1-q*1.5));S.ear.t=m.ear+q*.6;S.smile.t=q>.7?.5:m.smile;S.puff.t=0;S.open.t=q>=1?.18+Math.sin(st.t*2.4)*.16:0;S.tail.t=0;
   if(q>=1&&R()<dt*1.3)spawn(1,()=>({k:'z',x:crown.x+12*s,y:crown.y,vx:14,vy:-26,life:2,s:12}))}
  else if(hk==='angry'){S.swell.t=q*.3;S.sq.t=0;S.headY.t=m.headY*.6;S.puff.t=.75+q*.55;S.red.t=1;S.brow.t=.7;S.lid.t=.7;S.smile.t=-1;S.ear.t=-.5*q+Math.sin(st.t*30)*.12*q;S.open.t=0;
   if(R()<dt*(4+q*18))for(const j of[-1,1])puff(1,crown.x+j*18*s,crown.y+14*s,j*(1+q))}
  else{S.sq.t=-q*.12+Math.sin(st.t*9)*.03*q;S.head.t=m.head-q*.62+Math.sin(st.t*13)*.05*q;S.headY.t=-q*3;S.open.t=q*(.65+Math.sin(st.t*13)*.2);S.puff.t=0;S.brow.t=-.5*q;S.ear.t=m.ear-q*.7;if(q>.45)st.squint=1}}
 S.bub.t=st.textT>0?1:0;
 if(S.spin.t&&Math.abs(S.spin.t-S.spin.x)<.004&&Math.abs(S.spin.v)<.05){S.spin.x-=S.spin.t;S.spin.t=0}
 if(st.z>0||st.vz>0){const n=6;for(let i=0;i<n&&(st.z>0||st.vz>0);i++){const h=dt/n;st.vz-=1150*h;st.z+=st.vz*h;if(st.z<=0){S.sq.v+=Math.min(9,-st.vz*.017);S.ear.v+=6;puff(5,foot.x,foot.y,(R()-.5)*2);st.z=0;st.vz=0}}}
 st.cd-=dt;
 if(st.cd<0){
  if(slp){spawn(1,()=>({k:'z',x:crown.x,y:crown.y,vx:14,vy:-26,life:2.2,s:13}));st.cd=1.1}
  else if(w.angry>.6){for(const q of[-1,1])puff(2,crown.x+q*8*s,crown.y+6*s,q*.7);if(st.idle>1&&R()<.4)S.sq.v+=5;st.cd=1.2}
  else if(w.tired>.6){spawn(1,()=>({k:'z',x:crown.x,y:crown.y,vx:14,vy:-26,life:1.6,s:10}));st.cd=3.5}
  else st.cd=.6}
 if(st.dizzy>0&&R()<dt*9)spawn(1,()=>{const a=st.t*7;return{k:'star',x:crown.x+Math.cos(a)*26*s,y:crown.y+Math.sin(a)*8*s,vy:-10,life:.6,s:6,r:a,vr:4,c:'#fff3d6'}});
 const n=Math.max(1,Math.ceil(dt*240)),h=dt/n;for(let i=0;i<n;i++)for(const q of all)q.step(h);
}

const INK='#4d3527',LN='#5f4535',FUR='#fff6e4',SH='#f3dfc6',TAN='#e6cba9',HORN='#c49c78';
const tint=(k,q)=>{const[r,g,b,glow]=look.rage?look.face.map((v,i)=>mix(v,look.rage[i],k)):look.face;return`rgb(${Math.round(r+k*glow-q*30)},${Math.round(g-k*44-q*8)},${Math.round(b-k*50-q*22)})`};
const blob=(x,y,a,b,r=0)=>{const p=new Path2D;p.ellipse(x,y,a,b,r,0,TAU);return p};
const wool=blob(-3,-21.5,17.5,13.5);
const skull=new Path2D('M-7.5 -14C-7.5 -25 1 -30.5 11 -30.5C21 -30.5 29.5 -25 29.5 -14C29.8 -10.5 31.5 -9 34 -6.6Q32.6 -5.6 31.4 -5.8Q32.8 -3.4 32.6 -1Q31 -1 29.8 -1.6C26.6 4.6 19 6.8 11 6.8C3 6.8 -4.6 4.6 -7.8 -1.6Q-9 -1 -10.6 -1Q-10.8 -3.4 -9.4 -5.8Q-10.6 -5.6 -12 -6.6C-9.5 -9 -7.8 -10.5 -7.5 -14Z');
const h1=new Path2D('M-2.4 -24Q-6.6 -32 -4.6 -37.6Q-3.4 -39.4 -1.6 -38Q4 -34.4 5.6 -27Z'),h2=new Path2D('M24.4 -24Q28.6 -32 26.6 -37.6Q25.4 -39.4 23.6 -38Q18 -34.4 16.4 -27Z');
const rings=new Path2D('M-5 -34Q-2.6 -33.4 .4 -35.2M-4.4 -30Q-1 -29.4 3 -31.8M27 -34Q24.6 -33.4 21.6 -35.2M26.4 -30Q23 -29.4 19 -31.8');
const tuft=new Path2D('M5.6 -29.4Q5.4 -33.8 9.2 -33.6Q11.4 -35.6 13.8 -33.2Q16.8 -33.4 17 -29.6Z');
const curl=new Path2D('M8 -26.4Q6.4 -22.6 9 -21.6Q11 -21.4 11.4 -24Q11 -20.4 13.4 -20.4Q15.6 -20.8 15 -25');
const earP=new Path2D('M3 -5.4C-5 -7 -12 -8.6 -17.6 -7.4Q-19.8 -6.6 -19.4 -4C-17.6 3 -10 7 2 5Z'),earI=new Path2D('M0 1.4C-6 .6 -11 -3.8 -17 -4.4C-15.4 1.4 -9 4.6 0 3.6Z');
const petal5=(n,a,b,o)=>{const p=new Path2D;for(let i=0;i<n;i++){const t=i/n*TAU-PI/2;p.moveTo(Math.cos(t)*o,Math.sin(t)*o);p.ellipse(Math.cos(t)*o,Math.sin(t)*o,a,b,t,0,TAU)}return p};
const dao=petal5(5,2.7,2.4,3.1),mai=petal5(5,2.6,1.9,2.9),leafP=new Path2D('M0 0Q5 -1.4 7 3.4Q1.8 4.6 0 0Z');
const tailP=new Path2D('M4 3C1 -3 -1.6 -8 -1.4 -12.4Q-6.4 -11 -7.6 -7.4Q-9 -7 -10 -7.2Q-9.4 -4 -10 -1.4Q-11 -.6 -12 -.6C-10.4 5 -4 8 4 3Z');
const bellP=new Path2D('M-5.4 4.4Q-4 3 -4 -.6Q-4 -5.6 0 -5.6Q4 -5.6 4 -.6Q4 3 5.4 4.4Q0 6 -5.4 4.4Z');
const bloom=(x,y,p,f,m,k)=>{c.save();c.translate(x,y);c.scale(k,k);line(p,3.6);fill(p,f);fill(blob(0,0,1.9,1.9),m);c.restore()};
const fill=(p,f)=>{c.fillStyle=f;c.fill(p)};
const line=(p,lw=4.2)=>{c.lineWidth=lw;c.strokeStyle=LN;c.stroke(p)};
const both=(p,f)=>{line(p);fill(p,f)};

function pose(ox,oy){
 const s=scale();place(1,0,0);
 c.translate(ox,oy-st.z*s);
 let d=S.dir.x;if(Math.abs(d)<.14)d=.14*(d<0?-1:1);d=clamp(d,-1.12,1.12);
 const q=clamp(S.sq.x,-.35,.45),sw=1+clamp(S.swell.x,-.12,.42);
 c.scale(d*s*(1+q*.55)*sw,s*(1-q)*sw);
 c.translate(S.lunge.x,0);
}
const bodyT=()=>{c.translate(0,(look.legs===false?0:S.lie.x*8)-S.run.x*Math.abs(Math.sin(st.gait))*5);c.translate(0,-33);c.rotate(S.spin.x*-1+S.pitch.x+clamp(S.sw.x,-1.25,1.25));c.translate(0,33)};
const headT=()=>{c.translate(1,-29+S.headY.x);c.rotate(S.head.x-clamp(S.sw.x,-1.25,1.25)*.45);c.scale(1.24,1.24)};
const at=(x,y)=>{const m=c.getTransform();return{x:(m.a*x+m.c*y+m.e)/D+OX,y:(m.b*x+m.d*y+m.f)/D+OY}};

function leg(hx,ph,far,front){
 const r=S.run.x,l=S.lie.x,hy=-15+l*8,st2=st.charge*4;
 let fx=hx-Math.cos(ph)*10*r+(hx>0?1:-1)*st2,fy=-Math.max(0,Math.sin(ph))*9*r;
 if(st.carry||st.toss){fx+=Math.sin(st.kp+hx*.55+(far?1.6:0))*st.ka+(hx>0?1.5:-1.5);fy=1.5-Math.abs(Math.cos(st.kp+hx*.55))*st.ka*.45}
 else if(st.z>2||st.play?.fly===1){const k=st.play?.fly?1.2:Math.min(1,st.z/30);fx+=(hx>0?6:-6)*k;fy-=4*k}
 fx=mix(fx,hx+(hx>0?7:-3),l);
 if(front&&!far){const k=S.paw.x;fx=mix(fx,hx+15+Math.sin(st.t*15)*2.5,k);fy=mix(fy,-14+Math.sin(st.t*15)*4,k);if((st.play?.k==='dig'||st.play?.k==='chest')&&st.play.eat>0)fy-=Math.abs(Math.sin(st.t*24))*9;if(st.act==='stomp')fy-=Math.abs(Math.sin((st.actT-.0)*PI/.3))*7}
 const slack=clamp(15-Math.hypot(fx-hx,fy-hy),0,16)*.6,kx=(hx+fx)/2+(hx>0?slack:-slack),ky=(hy+fy)/2;
 const p=new Path2D;p.moveTo(hx,hy);p.quadraticCurveTo(kx,ky,fx,fy-4);
 if(look.bird){stroke(p,LN,6.6);stroke(p,look.hoof,2.8);const t=new Path2D(`M${fx-3.4} ${fy-.6}L${fx} ${fy-3.4}L${fx+6} ${fy-.6}M${fx} ${fy-3.4}L${fx+2} ${fy-.2}`);c.lineJoin='round';stroke(t,LN,5.4);stroke(t,look.hoof,2.2);return}
 c.lineCap='round';line(p,12);c.lineWidth=8.8;c.strokeStyle=far?look.shade:look.fur;c.stroke(p);
 const f=new Path2D;f.roundRect(fx-4.4,fy-4.2,8.8,4.6,2.3);fill(f,look.hoof);
}

function eye(x,y,side,fc){
 const o=clamp(S.lid.x,0,1.05),r=3.4,h=4.2,wet=clamp(S.wet.x,0,1);
 c.lineCap='round';
 if(st.dizzy>0){c.beginPath();for(let i=0;i<24;i++){const a=i*.5+st.t*9,q=i/24*5;c.lineTo(x+Math.cos(a)*q,y+Math.sin(a)*q)}c.lineWidth=1.4;c.strokeStyle=INK;c.stroke();return}
 if(st.squint){c.beginPath();c.moveTo(x+side*3.2,y-3);c.lineTo(x-side*2.4,y);c.lineTo(x+side*3.2,y+3);c.lineWidth=2;c.lineJoin='round';c.strokeStyle=INK;c.stroke();return}
 if(o<.16){c.beginPath();const j=S.joy.x>.5?1:-1;c.arc(x,y+j*2,r,j>0?PI*1.12:PI*.12,j>0?PI*1.88:PI*.88);c.lineWidth=2;c.strokeStyle=INK;c.stroke()}
 else{
  c.save();c.beginPath();c.ellipse(x,y,r,h,0,0,TAU);c.fillStyle=INK;c.fill();c.clip();
  const sh=wet*Math.sin(st.t*16)*.25;
  
  c.fillStyle='#fff';c.beginPath();c.arc(x+1+sh,y-1.5,1.25+wet*.35,0,TAU);c.fill();c.beginPath();c.arc(x-1.1-sh,y+1.6,wet*.95,0,TAU);c.fill();c.restore();
  const cut=1-o;
  if(cut>.04){c.save();c.translate(x,y-h-.4+cut*h*1.9);c.rotate(-S.brow.x*.55*side);c.fillStyle=fc;c.fillRect(-r-2,-h*2,r*2+4,h*2);c.beginPath();c.moveTo(-r-.3,0);c.lineTo(r+.3,0);c.lineWidth=1.7;c.strokeStyle=INK;c.stroke();c.restore()}}
 if(wet>.05){c.globalAlpha=wet;c.fillStyle='#8fd6f7';c.beginPath();c.ellipse(x+side*2.6,y+h*.95+Math.sin(st.t*9+side)*.3,1.7,2.1,0,0,TAU);c.fill();c.fillStyle='#fff';c.beginPath();c.arc(x+side*2.6-.5,y+h*.95-.6,.5,0,TAU);c.fill();c.globalAlpha=1}
}
const brow=(x,y,side)=>{const k=clamp((Math.abs(S.brow.x)-.15)*4,0,1);c.save();c.translate(x,y+k*1.6);c.rotate(-S.brow.x*.9*side);c.beginPath();c.moveTo(-2.3,.4);c.quadraticCurveTo(0,-1.1*(1-k),2.3,.4);c.lineWidth=1.6;c.lineCap='round';c.strokeStyle=look.mark;c.stroke();c.globalAlpha=k;c.strokeStyle=LN;c.stroke();c.restore()};
const ear=(x,y,a,far)=>{c.save();c.translate(x,y);c.rotate(a);if(far)c.scale(-1,1);both(earP,look.fur);fill(earI,'#ffc4bd');c.restore()};

const twice=draw=>{draw();c.save();c.translate(22,0);c.scale(-1,1);draw();c.restore()};
const stroke=(p,col,lw)=>{c.lineWidth=lw;c.lineCap='round';c.strokeStyle=col;c.stroke(p)};
const roundSkull=new Path2D('M-8.4 -12.6C-8.4 -24.6 .6 -30.5 11 -30.5C21.4 -30.5 30.4 -24.6 30.4 -12.6C30.4 -1.4 22.4 6.8 11 6.8C-.4 6.8 -8.4 -1.4 -8.4 -12.6Z');
const catEar=new Path2D('M-8 5Q-10.6 -7 -8.4 -15.4Q-7.4 -18 -5 -16.6Q4.4 -10.6 8.6 -.6Z'),catEarIn=new Path2D('M-5.4 1Q-7.4 -6 -6.2 -12Q.6 -7.4 4 -1Z');
const catTail=new Path2D('M4 5C-7 7 -15 0 -13 -10C-11.8 -16 -15.6 -20.4 -19.4 -17.6'),catTailTip=new Path2D('M-13.2 -12.6C-12.6 -17 -15.8 -20.2 -19.4 -17.6');
const catBack=new Path2D('M-14 -34Q-12.4 -30 -13.4 -26.4M-8.4 -36Q-6.8 -31 -7.8 -27.4M-18.6 -30Q-17 -27.6 -17.6 -24.6');
const catBrow=new Path2D('M11 -29.4V-23.6M6.2 -28.8Q6 -26 7.2 -24.4M15.8 -28.8Q16 -26 14.8 -24.4'),catCheek=new Path2D('M-8.4 -9.4L-4.6 -8.8M-7.8 -5.6L-4.4 -5.8');
const whisker=new Path2D('M-1.6 -1.4L-13 -3.6M-1.4 1L-12.4 2.2');
const oxHorn=new Path2D('M5 -25.6C-6 -23.6 -18.4 -27.4 -19 -38.4Q-19 -44.4 -14.8 -47.6Q-12.8 -48.6 -12.8 -46.2C-13 -38 -5 -33.4 8 -32.4Z'),oxRings=new Path2D('M-16.2 -32.4Q-13.4 -33.6 -12 -36.6M-11.8 -28.6Q-9.2 -30 -8 -33.2M-6.2 -26.4Q-4 -28.2 -3.2 -31.2');
const oxTuft=new Path2D('M2.6 -28.6Q3.4 -34.6 7.6 -33.2Q10.6 -37 13.4 -33.4Q18.2 -35 19.4 -28.8Q17 -24.6 15 -26.6Q13 -21.6 10.6 -25.4Q7.4 -22.8 6.8 -26.6Q4 -25.6 2.6 -28.6Z');
const oxTail=new Path2D('M4 -1C-5 -6 -9.4 0 -9 9'),oxTailEnd=new Path2D('M-9 6.4Q-13.4 11 -10.6 17Q-8.6 18.4 -7 16.4Q-4.8 11 -9 6.4Z');
const flap=(x,y,k,b,draw)=>{let near=true;twice(()=>{c.save();c.translate(x,y);c.rotate(-(near||!st.swap?S.ear.x:SWAY)*k-b);near=false;draw();c.restore()})};
const SWAY=-.25,tipAt=(x,y,k,b,px,py)=>{const a=-SWAY*k-b;return[22-x-Math.cos(a)*px+Math.sin(a)*py,y+Math.sin(a)*px+Math.cos(a)*py]};
const nostrils=col=>{fill(blob(9.6,-3.8,1.5,1.1,-.35),col);fill(blob(19,-3.8,1.5,1.1,.35),col)};
const cord=(p,col,lw)=>{stroke(p,LN,lw+4.2);stroke(p,col,lw)};
const ratTail=new Path2D('M4 6C-6 9 -10 2 -15 4C-20 6 -21 -1 -18 -4');
const tigerTail=new Path2D('M4 5C-8 7 -15 0 -13.4 -10C-12.4 -15 -15 -18 -18 -16.4'),tigerBands=new Path2D('M-5.4 1.4L-3 6.6M-12.6 -2.4L-7.8 -.2M-15.8 -9.6L-10.6 -9'),tigerEnd=new Path2D('M-14.6 -15.6Q-16.2 -17.2 -18 -16.4');
const tigerBack=new Path2D('M-13.6 -35Q-11.6 -30 -13 -24.6M-7.6 -36Q-5.6 -30 -7 -25M-19 -30Q-16.4 -26 -17.6 -21.6'),tigerKing=new Path2D('M6.4 -28H15.6M7.4 -24.8H14.6M11 -28V-21.8'),tigerCheek=new Path2D('M-8.6 -12.4L-3.8 -11.6M-8.4 -8L-4.4 -7.8M-7.4 -3.6L-4 -4.4');
const dragonHorn=new Path2D('M3.4 -26C.4 -32 -5.4 -34.4 -7.2 -40.6Q-7 -43.4 -4.6 -42.6Q-3.2 -40.2 -1.2 -38.8Q-1.6 -42.4 .2 -45.6Q2.4 -46.8 3 -44.2C3 -38.6 6.8 -34.6 9 -28Z');
const dragonFin=new Path2D('M4 -5Q-6 -8 -13 -13.6Q-12 -8.4 -17 -6.4Q-13 -3.6 -15.4 .8Q-9 .4 -8 4.4Q-2 4 4 4Z'),dragonFinIn=new Path2D('M-1 -2.6L-9.6 -8M-1.6 -.4L-11.4 -4.6M-1.4 1.6L-9.4 -.8');
const dragonMane=new Path2D('M4 -31Q-6 -34 -9.6 -27Q-15.6 -27 -14.4 -19.6Q-19.6 -16.6 -15.6 -11Q-18.4 -5 -12.4 -2.4Q-12 3.6 -5 3.4L6 -4Z'),dragonBeard=new Path2D('M-8.6 .4C-11.6 3.2 -17.4 2.8 -19 -1C-20 -4.2 -16.6 -5.6 -15.8 -3.2');
const dragonSpikes=new Path2D('M-23 -24L-24 -33.6L-16.4 -31.4L-15.4 -40.6L-8.4 -34.4L-4.4 -42L0 -33Z'),dragonTail=new Path2D('M5 5C-5 8 -13 2 -12 -7'),dragonFlame=new Path2D('M-12 -4.6Q-19.4 -8 -16.8 -16Q-14.8 -13.6 -13.4 -14Q-13.6 -19.4 -9.4 -22Q-9.2 -17.4 -6.8 -15.6Q-4.6 -8 -12 -4.6Z');
const horseSkull=new Path2D('M-7.4 -13C-7.4 -25 1 -30.5 11 -30.5C21 -30.5 29.4 -25 29.4 -13C29.4 -4 27 9.4 13.4 9.4C-.4 9.4 -7.4 -4 -7.4 -13Z');
const horseEar=new Path2D('M-5.4 4Q-8.8 -6 -4.6 -15.4Q-3 -17.4 -1.6 -15.2Q5.4 -7 5 2Z'),horseEarIn=new Path2D('M-3 1Q-5 -5.4 -3 -11Q1.6 -6 2 0Z');
const horseMane=new Path2D('M14 -36.4Q-2 -40 -9.4 -30.4Q-16.4 -27 -14.6 -18.6Q-18.6 -12 -14.4 -5.6Q-16 1.4 -9.4 6.4Q-4.6 2 -4 -6L10 -24Z'),horseLock=new Path2D('M4.6 -30.4Q8 -36.4 14.6 -33.6Q19.4 -32 17.4 -27.4Q15.8 -21.6 9.4 -18.8Q10.6 -22.4 8.8 -24Q6 -22 3.4 -22.2Q5.6 -26 4.6 -30.4Z');
const horseTail=new Path2D('M5 -2C-3 -10 -12 -7 -13 2C-13.6 9 -17 12 -19.4 12.6C-12 17.6 -5 13 -4 5Q-2.6 1 5 5Z');
const monkeyHair=new Path2D('M-30 -50H52V30H-30ZM11 -20.6C4 -27.4 -6.4 -22.6 -5.6 -12.4C-5.6 -7 -9.6 -6 -8.6 0C-6 9 4 9 11 9C18 9 28 9 30.6 0C31.6 -6 27.6 -7 27.6 -12.4C28.4 -22.6 18 -27.4 11 -20.6Z');
const monkeyTail=new Path2D('M4 6C-8 9 -17 2 -16 -8C-15 -17 -4.6 -16 -6 -9.4C-7 -5.6 -11 -7 -10.4 -9.6'),monkeyTuft=new Path2D('M5.4 -29.2Q5 -35 8.6 -34Q10.4 -38.6 13 -34.2Q17 -35.4 16.6 -29.2Z');
const comb=new Path2D('M1.6 -27Q-1.6 -35.6 3.4 -37.4Q6.4 -37.6 7 -34.4Q7.4 -42.4 12 -42.4Q16 -41.8 15.6 -35Q18.4 -38.4 21.2 -36Q23.8 -32.6 20 -26.4Z'),wattle=new Path2D('M11.4 2.6Q8.4 9.4 11.8 10.8Q14.2 11 14.3 7.4Q14.4 11 16.8 10.8Q20.2 9.4 17.2 2.6Z');
const plume=new Path2D('M5 5C-6 4 -16 -3 -15.6 -16C-15.4 -22 -21 -23 -22.6 -19.4C-23.6 -30 -9 -31 -7 -18C-5.4 -10 -1 -6 6 -5Z'),plume2=new Path2D('M5 7C-7 9 -19 5 -21 -6C-22 -11 -27 -10.6 -27.4 -7.4C-30.4 -17 -17 -20 -14 -10C-11.6 -3 -4 -2 6 -2Z');
const wing=new Path2D('M7 -6C1 -9.4 -9 -7 -11.4 1Q-9 2 -7.4 1.4Q-6.8 5 -3.4 4.4Q-1.6 7.4 1.6 5.4C7 4 10 -1 7 -6Z');
const dogEar=new Path2D('M5 -5.4C-3 -9 -11 -5 -13.4 4C-15.4 12 -13 19 -8.6 18.6C-3.4 18 -2 8 5.4 1.4Z');
const dogTail=new Path2D('M4 3C-6 3 -12 -4 -10 -12C-8.4 -18 -1.6 -16.6 -3 -11.6');
const pigEar=new Path2D('M8 -3C5 -11 -3 -15.4 -9.6 -14.4Q-12.4 -12.8 -11.4 -8Q-14 -3 -12 -.6Q-7 -2.6 -5.4 5Z'),pigFold=new Path2D('M-11.4 -8Q-5.6 -9.6 -1.6 -4.4'),pigTail=new Path2D('M4 1C-3 3 -8 0 -7 -4.4C-6 -8 -1.6 -6.6 -3 -3.4C-4.6 0 -11 -.6 -13 -4.4');
const snakeEnd=new Path2D('M-12 -4C-22 1 -29 -1 -31 -8.4Q-31.6 -11 -29.4 -10C-26 -7.6 -20 -10 -12 -11Z');
const LOOK={
 goat:{fur:FUR,shade:SH,mark:TAN,hoof:'#b58c6b',face:[255,246,228,0],skull,top:-39,tip:[25.6,-38.4],
  tail(){both(tailP,FUR)},
  body(){fill(blob(-14.6,-26,1.7,2.3,.5),TAN);fill(blob(-10.4,-29.2,1.8,2.4,.5),TAN)},
  behind(){ear(-6,-17,-S.ear.x*.8-.2,false);ear(28,-17,S.ear.x*.8+.2,true);both(h1,HORN);both(h2,HORN);stroke(rings,'#97704f',1.3);line(tuft)},
  crest(fc){fill(tuft,fc)},
  front(){stroke(curl,TAN,1.5)},
  muzzle(){},
  nose(){fill(blob(14.3,-5.2,3.3,2.1),'#ff9d9a')}},
 cat:{fur:'#fbbd78',shade:'#e9a35f',mark:'#dd8d47',hoof:'#fff4e2',face:[251,189,120,4],skull:roundSkull,top:-41,tip:tipAt(-.4,-22,.62,.1,-7.2,-18.4),
  tail(){stroke(catTail,LN,11);stroke(catTail,this.fur,6.8);stroke(catTailTip,'#fff4e2',6.8)},
  body(){stroke(catBack,this.mark,2.6)},
  behind(){flap(-.4,-22,.62,.1,()=>{both(catEar,this.fur);fill(catEarIn,'#ffc4bd')})},
  crest(){},
  front(){stroke(catBrow,this.mark,2.3);twice(()=>stroke(catCheek,this.mark,2))},
  muzzle(){fill(blob(14.3,1.4,9.6,6.6),'#fff4e2')},
  nose(){twice(()=>stroke(whisker,LN,1.1));fill(new Path2D('M11.7 -6.2Q14.3 -7.4 16.9 -6.2Q17 -4.2 14.3 -3Q11.6 -4.2 11.7 -6.2Z'),'#f58a88')}},
 buffalo:{fur:'#a9a4b0',shade:'#8f8a98',mark:'#827c8b',hoof:'#5c5561',face:[169,164,176,46],skull:roundSkull,top:-47,tip:[35.4,-49.4],lip:false,
  tail(){stroke(oxTail,LN,7.4);stroke(oxTail,this.fur,3.4);both(oxTailEnd,'#6b6472')},
  body(){},
  behind(){ear(-6,-15,-S.ear.x*.8-.12,false);ear(28,-15,S.ear.x*.8+.12,true);twice(()=>{both(oxHorn,'#776d78');stroke(oxRings,'#9d93a0',1.4)})},
  crest(){},
  front(){both(oxTuft,'#6b6472')},
  muzzle(){fill(blob(14.3,.6,13,8),'#e3d6d2')},
  nose(){nostrils('#7d6a6c')}},
 rat:{fur:'#cfc6c4',shade:'#b5aaa9',mark:'#a1959a',hoof:'#f7b9b4',face:[207,198,196,34],skull:roundSkull,top:-43,tip:tipAt(-2.4,-23,.5,.12,-4.4,-21.2),
  tail(){cord(ratTail,'#f7b9b4',2.6)},
  body(){},
  behind(){flap(-2.4,-23,.5,.12,()=>{both(blob(-4.4,-8.6,10.4,10.8),this.fur);fill(blob(-4,-7.8,6.8,7.2),'#ffc4bd')})},
  crest(){},
  front(){},
  muzzle(){fill(blob(14.3,1.6,9,6.4),'#f6efeb')},
  nose(){twice(()=>stroke(whisker,LN,1.1));fill(blob(14.3,-5.4,2.7,2.1),'#f58a88');}},
 tiger:{fur:'#fb9f4b',shade:'#e58836',mark:'#6b4030',hoof:'#fff4e2',face:[251,159,75,4],skull:roundSkull,top:-39,tip:tipAt(-1,-24,.55,.05,-3,-15),
  tail(){cord(tigerTail,this.fur,7.4);stroke(tigerBands,this.mark,2.8);stroke(tigerEnd,this.mark,7.4)},
  body(){stroke(tigerBack,this.mark,3)},
  behind(){flap(-1,-24,.55,.05,()=>{both(blob(-3,-5.4,7.8,7.8),this.fur);fill(blob(-2.6,-4.6,4.6,4.6),'#fff4e2')})},
  crest(){},
  front(){stroke(tigerKing,this.mark,2.3);twice(()=>stroke(tigerCheek,this.mark,2.6))},
  muzzle(){fill(blob(14.3,1.2,10.6,7),'#fff4e2')},
  nose(){twice(()=>stroke(whisker,LN,1.1));fill(new Path2D('M11 -6.4Q14.3 -7.8 17.6 -6.4Q17.8 -4 14.3 -2.8Q10.8 -4 11 -6.4Z'),'#e8736f')}},
 dragon:{fur:'#7fcdb8',shade:'#ffe0a0',mark:'#4fa894',hoof:'#f3b04e',face:[127,205,184,0],rage:[240,176,150,0],skull:roundSkull,top:-45,tip:[20.1,-47.6],lip:false,
  tail(){cord(dragonTail,this.fur,6.6);both(dragonFlame,'#f58a4e')},
  back(){both(dragonSpikes,'#f58a4e')},
  body(){for(const q of[[-15,-26],[-9,-29],[-10,-22],[-16,-19.6]]){c.beginPath();c.arc(q[0],q[1],2.6,.2,PI-.2);c.lineWidth=1.6;c.lineCap='round';c.strokeStyle=this.mark;c.stroke()}},
  behind(){twice(()=>both(dragonMane,'#f58a4e'));flap(-6,-13,.5,-.1,()=>{both(dragonFin,'#a5e0cf');stroke(dragonFinIn,this.mark,1.3)});twice(()=>both(dragonHorn,'#ffd37a'))},
  crest(){},
  front(){fill(blob(11,-25.4,3,2.2),'#ffd37a');fill(blob(5.4,-26.6,1.9,1.5),this.mark);fill(blob(16.6,-26.6,1.9,1.5),this.mark)},
  muzzle(){fill(blob(14.3,.8,12.4,7.8),'#ffe9bd')},
  nose(){nostrils('#a8764a');for(const j of[1,-.72]){c.save();c.translate(14.3,0);c.scale(j,1);c.rotate(-S.beard.x*.2);stroke(dragonBeard,LN,1.7);c.restore()}}},
 snake:{fur:'#b9d977',shade:'#9cc05c',mark:'#7fa544',hoof:'#b9d977',face:[185,217,119,60],skull:roundSkull,top:-33,tip:[11,-32.4],lip:false,legs:false,
  tail(){},
  torso(){
   c.save();c.translate(-14,-7);c.rotate(S.tail.x*.35);c.translate(14,7);both(snakeEnd,this.fur);c.restore();
   for(const q of[[-1,-7.6,23,8.4],[0,-17.4,17.4,8],[1,-26,11.6,7.6]]){const p=blob(...q);line(p);fill(p,this.fur);c.save();c.clip(p);fill(blob(q[0]+4,q[1]+q[3]*.8,q[2]*.8,q[3]*.62),'#fbf0b8');for(const j of[-.82,-.5])fill(blob(q[0]+q[2]*j,q[1]-q[3]*.35,2.6,2,-.3),this.mark);c.restore()}},
  behind(){},
  crest(){},
  front(){for(const q of[[11,-26.4,3.4,2.6],[4.6,-24.4,2.2,1.8],[17.4,-24.4,2.2,1.8]])fill(blob(...q),this.mark)},
  muzzle(){fill(blob(14.3,3,14,6.4),'#fbf0b8')},
  nose(){fill(blob(12.4,-4.4,.9,.8),this.mark);fill(blob(16.2,-4.4,.9,.8),this.mark);if(S.lie.x<.5&&S.smile.x>0){const k=.7+.3*Math.sin(st.t*5),t=new Path2D(`M14.3 0V${2.6+k*3}L12 ${5.4+k*3}M14.3 ${2.6+k*3}L16.6 ${5.4+k*3}`);c.lineJoin='round';stroke(t,LN,4.4);stroke(t,'#ff8fa0',2)}}},
 horse:{fur:'#d08a5c',shade:'#b67347',mark:'#a3623b',hoof:'#5f4038',face:[208,138,92,30],skull:horseSkull,top:-42,tip:tipAt(1,-25,.5,.12,-3,-18.4),lip:false,
  tail(){both(horseTail,'#6b4438')},
  body(){},
  behind(){both(horseMane,'#6b4438');flap(1,-25,.5,.12,()=>{both(horseEar,this.fur);fill(horseEarIn,'#ffc4bd')})},
  crest(){},
  front(){fill(blob(13.4,-13,3.2,9),'#fff1dc');both(horseLock,'#6b4438')},
  muzzle(){fill(blob(14,3.6,12.6,9),'#f6dcc0')},
  nose(){nostrils('#8a5a44')}},
 monkey:{fur:'#b57d57',shade:'#9a6644',mark:'#94603f',hoof:'#ffdcb8',face:[255,220,184,0],skull:roundSkull,top:-39,tip:[10.6,-38.2],lip:false,
  tail(){cord(monkeyTail,this.fur,4.4)},
  body(){},
  behind(){flap(-8,-12,.25,0,()=>{both(blob(-4.4,-1,8,8.4),this.fur);fill(blob(-4,-.6,4.8,5.2),'#ffc9a6')});line(monkeyTuft)},
  crest(){fill(monkeyTuft,this.fur)},
  front(){c.save();c.clip(roundSkull);c.fillStyle=this.fur;c.fill(monkeyHair,'evenodd');c.restore()},
  muzzle(){},
  nose(){fill(blob(12.9,-4.8,.9,.8),'#a8694a');fill(blob(15.7,-4.8,.9,.8),'#a8694a')}},
 rooster:{fur:'#e08a4c',shade:'#c8733a',mark:'#c06a35',hoof:'#f3b04e',face:[255,218,138,0],skull:roundSkull,top:-43,tip:[11.8,-44],lip:false,bird:true,
  tail(){both(plume2,'#3f8f86');both(plume,'#2f6f78')},
  body(){},
  over(){c.save();c.translate(-6,-21);c.rotate(S.paw.x*(1.5+Math.sin(st.t*15)*.3)-S.run.x*.2);both(wing,'#f2b05e');c.restore()},
  behind(){both(comb,'#e2464f')},
  crest(){},
  front(){},
  muzzle(){},
  nose(){},
  mouth(op){both(wattle,'#e2464f');const o=op>.12?op*3.4:0,q=S.smile.x;if(o){const b=new Path2D(`M9.6 -2.6Q14.3 ${4+o*1.6} 19 -2.6Z`);line(b,3);fill(b,'#d98c2e')}
   const p=new Path2D('M8.2 -3.4Q10 -8.6 14.3 -9Q18.6 -8.6 20.4 -3.4Q17.6 -.4 14.3 2.4Q11 -.4 8.2 -3.4Z');c.save();c.translate(0,-o*.4);line(p,3);fill(p,'#ffb53e');if(!o)stroke(new Path2D(`M9.4 -3.4Q14.3 ${-3.2+q*2.4} 19.2 -3.4`),'#b8702a',1.2);c.restore()}},
 dog:{fur:'#edc492',shade:'#d8a873',mark:'#a8714a',hoof:'#fff4e2',face:[237,196,146,14],skull:roundSkull,top:-35,tip:[11,-32.4],
  tail(){cord(dogTail,this.fur,6.6)},
  body(){fill(blob(-12,-30,7,5.4,-.3),this.mark)},
  behind(){},
  crest(){},
  front(){c.save();c.clip(roundSkull);fill(blob(23.6,-10,7.4,9,.2),'#c08a5e');c.restore();fill(blob(11,-25,2.8,6.4),'#fff4e2');flap(-3.6,-23,.4,.02,()=>both(dogEar,this.mark))},
  muzzle(){fill(blob(14.3,.6,10,7.4),'#fff4e2')},
  nose(){fill(blob(14.3,-5.6,3.7,2.6),INK);fill(blob(13.2,-6.5,1.1,.6,-.2),'#a08a80')}},
 pig:{suds(list){const q=st.play?.k==='own'&&st.play.foam||0;if(q)for(const m of list)fill(blob(m[0],m[1],m[2]*q,m[3]*q,m[4]),'#f3fbff')},fur:'#ffc2c0',shade:'#f3a5a6',mark:'#e98f94',hoof:'#a8686c',face:[255,194,192,0],skull:roundSkull,top:-38,tip:tipAt(0,-22,.5,0,-10.4,-16),lip:false,
  tail(){cord(pigTail,this.fur,2.6)},
  body(){this.suds([[-14,-26,5,3.6,.4],[-4,-14,6,3,0],[-17,-15,3.4,2.6,0]])},
  behind(){flap(0,-22,.5,0,()=>{both(pigEar,'#ffaeb0');stroke(pigFold,this.mark,1.5)})},
  crest(){},
  front(){this.suds([[3,-23,4.6,3,-.3],[25,-13,3.4,4,0],[-3,-9,3,2.4,0],[17,-26,2.6,1.8,0]])},
  muzzle(){},
  nose(){const p=blob(14.3,-4.6,6.6,4.6);line(p,2.6);fill(p,'#ff9fa3');fill(blob(12,-4.6,1.1,1.8),'#b5575f');fill(blob(16.6,-4.6,1.1,1.8),'#b5575f')},
  drop:2.4}};
let look=LOOK.goat;

function goat(){
 look=LOOK[st.animal];
 const s=scale();let ox=S.x.x,oy=S.y.x;
 if(st.swap){const l=S.lunge.x,zz=st.z,sp=S.spin.x;S.lunge.x=0;st.z=0;S.spin.x=0;
  pose(0,0);bodyT();headT();const n=at(...look.tip);S.lunge.x=l;st.z=zz;S.spin.x=sp;
  ox=st.x-n.x;oy=st.y-n.y;S.x.x=S.x.t=ax=ox;S.y.x=S.y.t=ay=oy;S.x.v=S.y.v=0}
 if(st.home&&st.carry){const l=S.lunge.x;S.lunge.x=0;pose(0,0);bodyT();headT();const n=at(11,-34);S.lunge.x=l;
  let px=clamp(st.x,42*s,W-42*s)-n.x,py=Math.max(st.y+9,14*s)-n.y;pose(0,0);bodyT();const fb=Math.max(at(-11,0).y,at(8,0).y);py=Math.min(py,floor()+1-fb);
  if(st.grab){st.grab=false;st.gx=S.x.x-px;st.gy=S.y.x-py}
  ox=px+st.gx;oy=py+st.gy;S.x.x=S.x.t=ax=ox;S.y.x=S.y.t=ay=oy}
 foot={x:ox,y:oy};
 place(1,0,0);
 const up_=st.carry||st.toss,low=up_?floor():st.play?.fly&&trick(st.play.k)?area().y:oy,sh=1/(1+(low!==oy?Math.max(0,low-oy)*.6:st.z)*.012);c.globalAlpha=.2*sh;c.fillStyle='#3a0d16';c.beginPath();c.ellipse(ox,low+1,22*s*sh,5*s*sh,0,0,TAU);c.fill();c.globalAlpha=1;
 const jx=(st.charge>.4&&st.hk!=='tired'?(R()-.5)*st.charge*(st.hk==='angry'?3.4:1.6):0)+(w.sick>.3&&!calm?Math.sin(st.t*46)*(st.act==='shiver'?1.5:.35)*w.sick*s:0);
 c.lineJoin='round';
 const air=Math.abs(S.spin.x)>.01||up_;
 const legs=far=>{if(look.legs===false)return;c.save();if(air)bodyT();const g=st.gait;if(look.bird)leg(far?3:-6,far?g+PI:g,far,0);else if(far){leg(-6,g+PI,1,0);leg(8,g,1,1)}else{leg(-11,g,0,0);leg(3,g+PI,0,1)}c.restore()};
 if(st.home)cushion(s);
 pose(ox+jx,oy);legs(1);
 c.save();bodyT();
 c.save();c.translate(-17,-23);c.rotate(-.1+S.tail.x*.7);look.tail();c.restore();look.back?.();
 if(look.torso)look.torso();else{line(wool);fill(wool,look.fur);c.save();c.clip(wool);fill(blob(-3,-8.4,24,5),look.shade);look.body();c.restore()}
 c.restore();legs(0);
 bodyT();look.over?.();
 const hy=S.headY.x;
 const sc=new Path2D;sc.moveTo(-3,-24+hy*.5);sc.quadraticCurveTo(12,-12+hy*.4,27,-23+hy*.5);c.lineCap='round';line(sc,9.6);c.lineWidth=5.6;c.strokeStyle='#d93a45';c.stroke(sc);
 c.save();c.translate(14,-15+hy*.4);c.rotate(-S.beard.x*.7);c.translate(0,3.4);const cl=blob(0,5.6,1.7,1.7);line(cl,3.4);fill(cl,'#e9a63c');line(bellP,3.8);fill(bellP,'#ffc95c');fill(blob(-1.6,-1.6,.9,1.7,.3),'#fff0c4');c.lineWidth=1;c.strokeStyle='#e0962f';c.beginPath();c.moveTo(-3.6,2.2);c.quadraticCurveTo(0,3.4,3.6,2.2);c.stroke();c.restore();
 headT();
 nose=at(15,-2);crown=at(11,look.top);eyeP=at(3,-3);
 const m=c.getTransform(),dt=m.a*m.d-m.b*m.c,tg=st.home&&st.play?st.play:st,qx=(tg.x-OX)*D-m.e,qy=(tg.y-OY)*D-m.f;let lx=(m.d*qx-m.c*qy)/dt-14,ly=(m.a*qy-m.b*qx)/dt+9;const ln=Math.hypot(lx,ly)||1,am=Math.min(1,ln/40);
 if(st.act==='tilt'||st.act==='wave'){S.lx.t=-.5;S.ly.t=0}else if(st.carry&&st.cs==='high'){S.lx.t=.2;S.ly.t=1}else{S.lx.t=st.swap?.4:lx/ln*am;S.ly.t=st.swap?0:ly/ln*am}
 const rd=clamp(S.red.x,0,1),ill=clamp(w.sick,0,1),fc=tint(rd,ill);
 look.behind();
 const pf=Math.max(0,S.puff.x),ch=blob(-1.5,-3,5+pf*6.4,5+pf*3.8),c2=blob(23.5,-3,5+pf*6.4,5+pf*3.8);
 line(ch);line(c2);line(look.skull);
 look.crest(fc);fill(ch,fc);fill(c2,fc);fill(look.skull,fc);
 look.front();
 bloom(-5.6,-21.4,dao,'#ffa3a6','#ffe08a',1.06);c.save();c.translate(29,-20);line(leafP,3.2);fill(leafP,'#a3b877');c.restore();bloom(27.4,-22,mai,'#ffd65c','#f58f5e',.98);
 const fa=new Path2D(look.skull);fa.addPath(ch);fa.addPath(c2);c.save();c.clip(fa);c.translate(S.lx.x*2.2,S.ly.x*1.3);
 look.muzzle();c.globalAlpha=.8+.2*rd;const ck=rd>.4||ill>.4?'#ff8d86':'#ffb3ac';fill(blob(-1.2,-1.8,4.4+pf*1.2,4+pf*.5),ck);fill(blob(28,-1.8,3.7+pf*1.2,3.9+pf*.5),ck);c.globalAlpha=1;c.restore();c.save();c.translate(S.lx.x*2.2,S.ly.x*1.3);
 eye(5,-7.6,-1,fc);eye(23.4,-7.6,1,fc);
 brow(5,-15.2,-1);brow(23.4,-15.2,1);
 look.nose();
 c.lineWidth=1.5;c.strokeStyle=INK;c.lineCap='round';c.lineJoin='round';c.beginPath();if(look.lip!==false){c.moveTo(12.4,-4.4);c.quadraticCurveTo(14.3,-2.4,16.2,-4.4);c.moveTo(14.3,-3.3);c.lineTo(14.3,-1.4)}c.stroke();
 if(ill>.05){c.save();c.globalAlpha=ill;c.translate(11.6,-22.6-(1-ill)*14);c.rotate(-.05);const t=new Path2D;t.roundRect(-11.5,-5,23,9.4,3);line(t,3.6);fill(t,'#cfe9f7');c.lineWidth=1.5;c.strokeStyle='#7fb8d6';c.beginPath();c.moveTo(-7,-4.6);c.lineTo(-7,4);c.moveTo(7,-4.6);c.lineTo(7,4);c.stroke();c.restore()}
 const op=clamp(S.open.x,0,1.1);
 if(look.drop)c.translate(0,look.drop);
 if(look.mouth)look.mouth(op);
 else if(op>.12){const mo=blob(14.3,.5+op*1.3,1.8+op*1.9,.7+op*2.7);fill(mo,'#8c2a3a');c.save();c.clip(mo);fill(blob(14.4,2.6+op*2.4,3,1.9),'#ff9aa8');c.restore()}
 else{const q=S.smile.x,w0=S.wet.x*Math.sin(st.t*18)*.3,e=-.5-q*1.1;c.beginPath();c.moveTo(10.3,e);c.quadraticCurveTo(11.2,-.6+q*2.4+w0,14.3,-.6+Math.max(0,q)*.6);c.quadraticCurveTo(17.4,-.6+q*2.4-w0,18.3,e);c.stroke()}
 if(ill>.05){c.globalAlpha=ill;c.lineCap='round';c.lineWidth=4.4;c.strokeStyle=LN;c.beginPath();c.moveTo(17,1.4);c.lineTo(26,4.6);c.stroke();c.lineWidth=2.6;c.strokeStyle='#fff';c.stroke();c.lineWidth=1.2;c.strokeStyle='#e2464f';c.beginPath();c.moveTo(17.4,1.5);c.lineTo(23,3.5);c.stroke();c.globalAlpha=1}
 if(st.chew&&!ANIMALS[st.animal].toy){c.beginPath();c.moveTo(16,.6);c.quadraticCurveTo(21,0,25,4+Math.sin(st.t*11)*1.6);c.lineWidth=1.9;c.strokeStyle='#4f9a4f';c.stroke()}
 c.restore();
 place(1,0,0);
}

const blade=(x,y,h,b,col)=>{c.beginPath();c.moveTo(x-1.8,y);c.quadraticCurveTo(x-2+b*.4,y-h*.6,x+b,y-h);c.quadraticCurveTo(x+2.4+b*.3,y-h*.5,x+1.8,y);c.closePath();c.fillStyle=col;c.fill()};
const lawn=()=>{
 c.fillStyle='#b9c98a';c.beginPath();c.ellipse(0,2,63,6.5,0,0,TAU);c.fill();
 for(const q of[-60,-53,54,60])for(let i=-1;i<2;i++)blade(q+i*2.6,3,i?8:12,i*4,i?'#92ad62':'#7c9c52')};
function cushion(s){
 const b=clamp(S.lie.x,0,1);
 if(b>.02){place(s,S.x.x,area().y);c.scale(b,b);const p=new Path2D;p.roundRect(-31,-7,62,12,6);line(p,3.6);fill(p,'#e2464f');c.lineWidth=1.4;c.strokeStyle='#ffd65c';c.beginPath();c.moveTo(-24,-1);c.lineTo(24,-1);c.stroke();for(const q of[-31,31]){const k=blob(q,-1,2.4,2.4);line(k,3);fill(k,'#ffd65c')}}
}
const FOOD={
 cheese(){const p=new Path2D('M-16 0V-7L12 -20Q17 -19 17 -13V0Z');line(p,3.8);fill(p,'#ffd45c');c.save();c.clip(p);fill(new Path2D('M-16 -7L12 -20Q17 -19 17 -13L-16 -4Z'),'#ffe79a');for(const q of[[-6,-2.4,3],[5,-6,3.4],[13,-1,2.4]])fill(blob(q[0],q[1],q[2],q[2]*.9),'#e9ad3a');c.restore()},
 meat(){c.save();c.translate(0,-9);c.rotate(-.35);const b=new Path2D('M6 -2.4H15Q16 -6 19 -4.6Q21.4 -2.6 19.4 0Q21.4 2.6 19 4.6Q16 6 15 2.4H6Z'),m=blob(-3,0,12.4,9.4);line(b,3.8);fill(b,'#fff6e6');line(m,3.8);fill(m,'#c9733f');fill(blob(-6,-3.6,5,2.6,-.4),'#e39a62');c.restore()},
 fish(){const t=new Path2D('M8 -9L19 -17Q16.4 -9 19 -1Z'),b=blob(-2,-9,13.4,8);line(t,3.8);fill(t,'#6bacc8');line(b,3.8);fill(b,'#8cc4dc');c.save();c.clip(b);fill(blob(-2,-3,13,4.4),'#d6eef6');c.restore();fill(blob(-9,-10.6,1.7,1.9),INK);c.lineWidth=1.5;c.strokeStyle='#5b9ab6';c.beginPath();c.arc(-6.6,-9,5,-.9,.9);c.stroke()},
 pitaya(){const l=new Path2D('M-12 -9L-18 -15L-10.4 -16.4L-10 -25L-3.4 -20.6L1 -29L4.4 -20.4L11 -24.4L10.6 -16L18 -14L12 -8Z'),b=blob(0,-10.6,12.6,12);line(l,3.8);line(b,3.8);fill(l,'#8cc46a');fill(b,'#f2679a');for(const q of[[-6,-12],[1,-16],[6.4,-9],[-1.6,-6]])fill(new Path2D(`M${q[0]-3} ${q[1]+2}Q${q[0]} ${q[1]-5} ${q[0]+3} ${q[1]+2}Z`),'#a9d47e')},
 egg(){const b=new Path2D('M0 1C-9 1 -11.4 -5 -10.6 -11C-9.6 -18 -4.6 -24 0 -24C4.6 -24 9.6 -18 10.6 -11C11.4 -5 9 1 0 1Z');line(b,3.8);fill(b,'#fff6e0');for(const q of[[-4,-14,1.8],[4,-9,2.2],[-3,-5,1.4],[3.4,-17.6,1.3]])fill(blob(...q,q[2]),'#e2c49a')},
 carrot(){c.save();c.translate(0,-7);c.rotate(.12);const l=new Path2D('M9 -2Q15 -14 19 -9Q26 -9 20 -2.6Q26 2 19 4.4Q14 6 9 2Z'),b=new Path2D('M-19 1Q-6 -8.6 8 -7.4Q13.4 -6 13 0Q13 6.4 7 7Q-7 7.4 -19 1Z');line(l,3.8);fill(l,'#7fae58');line(b,3.8);fill(b,'#ff9440');stroke(new Path2D('M4 -7V-3M-3 -5.6V-2M1 6.6V3'),'#dd7426',1.6);c.restore()},
 banana(){const a=new Path2D('M-15 -14Q-12 2 6 1Q15 0 18 -8Q19 -11 16 -10.6Q6 -6 -4 -12Q-8 -15 -10 -18Q-15 -19 -15 -14Z');line(a,3.8);fill(a,'#ffdf5c');stroke(new Path2D('M-9 -9Q-2 -2.6 10 -4'),'#e0b43a',1.6);fill(blob(-12.4,-17.4,2,1.8),'#8a6438');fill(blob(17,-9.4,1.5,1.4),'#8a6438')},
 corn(){c.save();c.translate(0,-1);const b=new Path2D('M0 1C-7.6 1 -8.6 -8 -7.6 -15C-6.6 -23 -3 -28 0 -28C3 -28 6.6 -23 7.6 -15C8.6 -8 7.6 1 0 1Z'),l=new Path2D('M0 2C-12 2 -14 -8 -11.4 -17Q-6 -12 -3.4 -4Q0 -1 3.4 -4Q6 -12 11.4 -17C14 -8 12 2 0 2Z');line(b,3.8);fill(b,'#ffd45c');c.save();c.clip(b);for(let y=-26;y<0;y+=4.4)for(let x=-6;x<7;x+=4)fill(blob(x,y,1.5,1.6),'#f0b43a');c.restore();line(l,3.8);fill(l,'#8cb860');c.restore()},
 bone(){c.save();c.translate(0,-8);c.rotate(-.18);const p=new Path2D('M-9 -3.4H9Q9 -9.4 14 -8.6Q18.4 -7.4 16.8 -2.6Q21 1 17.4 5Q12.4 8.6 9 3.4H-9Q-12.4 8.6 -17.4 5Q-21 1 -16.8 -2.6Q-18.4 -7.4 -14 -8.6Q-9 -9.4 -9 -3.4Z');line(p,3.8);fill(p,'#fff6e6');stroke(new Path2D('M-7 1H7'),'#e2cfb2',1.6);c.restore()},
 yam(){c.save();c.translate(0,-8);c.rotate(-.12);const b=new Path2D('M-19 1Q-14 -9.6 0 -9.4Q9 -9.6 13 -7Q15.6 0 12.6 7Q4 10.4 -6 8.6Q-15 7 -19 1Z'),f=blob(12.8,0,4.2,7.4);line(b,3.8);line(f,3.8);fill(b,'#b0607c');fill(f,'#ffb35c');stroke(new Path2D('M-8 -4H-4M-1 2.4H3M-9 3H-6.4'),'#8c4560',1.5);c.restore()}};
const TRICKS=tricks({c:main,S,st,place,blob,line,fill,stroke,blade,food:FOOD,spawn,puff,hearts,petals,jump,flip,say,done,spots:()=>({nose,crown,foot}),INK,LN});
function toys(s){
 const g=st.play,a=area(),own=trick(g.k);if(own){own.front?.(g,s,a);place(1,0,0);c.globalAlpha=1;return}
 place(s,g.x,a.y);c.lineJoin='round';
 if(g.k==='grass'&&FOOD[ANIMALS[st.animal].toy]){const h=clamp(g.t*3,0,1)*(.3+.7*g.left);c.scale(h,h);FOOD[ANIMALS[st.animal].toy]()}
 else if(g.k==='grass'){const h=clamp(g.t*2.6,0,1)*(.12+.88*g.left);for(const q of[[-7,13,-5],[7,13,5],[-3.6,19,-2],[3.6,18,3],[0,22,.5]])blade(q[0],2,q[1]*h,q[2]+Math.sin(st.t*3+q[0])*1.5,q[0]?'#7fae58':'#5f9444')}
 else if(g.k==='melon'){const h=clamp(g.t*3,0,1);c.scale(h,h);const L=g.left,p=new Path2D;p.moveTo(-17,-13);p.quadraticCurveTo(-14,2,0,2);p.quadraticCurveTo(14,2,17,-13);p.closePath();line(p,3.8);fill(p,'#4f9a4f');const f=new Path2D;f.moveTo(-14,-13);f.quadraticCurveTo(-11,-1.6,0,-1.6);f.quadraticCurveTo(11,-1.6,14,-13);f.closePath();fill(f,'#eaf3cf');c.save();c.clip(f);c.fillStyle='#ff5a5f';c.fillRect(-13,-13+11*(1-L),26,11*L);c.restore();if(L>.45)for(const q of[[-7,-8],[-1,-5.6],[5.6,-8]])fill(blob(q[0],q[1],1,1.5),INK)}
 else if(g.k==='soup'){const h=clamp(g.t*3,0,1);c.scale(h,h);const t=blob(0,-12,13.4,3.8),p=new Path2D('M-13.4 -12Q-12 1 -5 1H5Q12 1 13.4 -12Z');line(p,3.8);line(t,3.8);fill(p,'#4f86c6');fill(t,'#fff');fill(blob(0,-11.6,11*(.3+.7*g.left),2.7*(.3+.7*g.left)),'#fff0c4');c.lineWidth=1.6;c.strokeStyle='#fff';c.beginPath();c.moveTo(-10.6,-5.4);c.quadraticCurveTo(0,-2.4,10.6,-5.4);c.stroke();c.lineCap='round';c.globalAlpha=.75;for(const q of[-5,0,5]){c.beginPath();c.moveTo(q,-17);c.quadraticCurveTo(q+3*Math.sin(st.t*3+q),-22,q,-27);c.stroke()}c.globalAlpha=1}
 else if(g.k==='leave'){const h=clamp(g.t*3,0,1);c.scale(h,h);const p=new Path2D;p.roundRect(-16,-38,32,39,2.5);line(p,3.8);fill(p,'#fff');c.textAlign='center';c.fillStyle=INK;c.font='700 6.4px "Baloo 2",sans-serif';c.fillText('ĐƠN XIN',0,-30);c.fillText('NGHỈ ỐM',0,-23.6);c.fillStyle='#d8cfc6';for(const q of[-19,-15,-11,-7])c.fillRect(-11,q,q===-7?12:22,1.5);if(g.n>1){const k=1+Math.max(0,1-(g.t-2.7)*6)*1.4;c.translate(3,-12);c.rotate(-.25);c.scale(k,k);c.lineWidth=1.5;c.strokeStyle=c.fillStyle='#d3303c';const b=new Path2D;b.roundRect(-13,-5.4,26,10.8,2);c.stroke(b);c.font='700 8px "Baloo 2",sans-serif';c.textBaseline='middle';c.fillText('DUYỆT',0,.6);c.textBaseline='alphabetic'}c.textAlign='start'}
 else if(g.k==='drum'){const q=1-g.sq*.12;c.scale(2-q,q);const p=new Path2D('M-14 -30Q-21 -15 -14 0H14Q21 -15 14 -30Z');line(p,4);fill(p,'#d3303c');c.lineWidth=2.2;c.strokeStyle='#ffd65c';c.beginPath();c.moveTo(-17,-20);c.quadraticCurveTo(0,-16,17,-20);c.moveTo(-17,-9);c.quadraticCurveTo(0,-5,17,-9);c.stroke();const t=blob(0,-30,14.6,4.4);line(t,3.8);fill(t,'#fff0d0')}
 else if(g.k==='dig'){const q=g.left||0;if(g.eat>0){fill(blob(0,1,13*q+2,3.4*q+.6),'#6b4527');fill(blob((S.x.x<g.x?-1:1)*20*q,-1,9*q,4.4*q),'#a8743f')}}
 else if(g.k==='chest'){const h=clamp(g.t*3,0,1),q=g.eat>0?g.left:0;c.scale(h,h);c.rotate(g.eat>0?Math.sin(st.t*34)*.05:0);
  const b=new Path2D('M-17 1V-14H17V1Z');line(b,3.8);fill(b,'#c8763c');c.save();c.translate(-17,-14);c.rotate(-q*.5);const l=new Path2D('M0 0V-4Q1 -12 9 -12H25Q33 -12 34 -4V0Z');line(l,3.8);fill(l,'#dc8c4c');c.fillStyle='#ffd65c';c.fillRect(6,-12,4,12);c.fillRect(24,-12,4,12);c.restore();
  if(q>.1)fill(blob(0,-15,14,3*q),'#ffe79a');c.fillStyle='#ffd65c';c.fillRect(-11,-14,4,15);c.fillRect(7,-14,4,15);const k=blob(0,-10,3,3.4);line(k,2.4);fill(k,'#ffd65c')}
 else if(g.k==='paper'){const h=clamp(g.t*3,0,1);c.scale(h,h);c.rotate(Math.sin(st.t*22)*(g.eat>0?.08:0));const p=new Path2D;const t=-28*(.15+.85*g.left);p.moveTo(-13,1);p.lineTo(13,1);p.lineTo(13,t+3);for(let i=0;i<6;i++)p.lineTo(13-(i+.5)*4.33,t+(i%2?3:-2));p.lineTo(-13,t+3);p.closePath();line(p,3.6);fill(p,'#fff');c.save();c.clip(p);c.fillStyle='#d3303c';c.font='700 6px "Baloo 2",sans-serif';c.textAlign='center';c.fillText('DEADLINE',0,-17);c.fillStyle='#cfc6bd';for(const q of[-12,-8,-4])c.fillRect(-9,q,q===-4?11:18,1.6);c.restore();c.textAlign='start'}
 else if(g.k==='ball'){c.globalAlpha=.18;c.fillStyle='#3a0d16';const q=1/(1+g.z*.012);c.beginPath();c.ellipse(0,1,9*q,2.4*q,0,0,TAU);c.fill();c.globalAlpha=clamp(g.life*2,0,1);c.translate(0,-g.z-9);c.rotate(g.r);const p=blob(0,0,9,9);line(p,3.8);fill(p,'#e2464f');c.save();c.clip(p);c.fillStyle='#ffd65c';c.fillRect(-10,-2.4,20,4.8);c.restore();fill(blob(-3,-4.6,2.2,1.4,-.6),'#ffb9b3');c.globalAlpha=1}
 else if(g.k==='lixi'){c.translate(0,-g.z);c.rotate(g.r);const p=new Path2D;p.roundRect(-7.5,-11,15,22,2);line(p,3.6);fill(p,'#de2f3c');c.beginPath();c.moveTo(-7,-10);c.quadraticCurveTo(0,-2,7,-10);c.lineWidth=1.3;c.strokeStyle='#ffd65c';c.stroke();fill(blob(0,2,3.4,3.4),'#ffd65c')}
 else if(g.k==='butterfly'){place(s,g.x,g.y);c.globalAlpha=clamp(g.life,0,1);const f=.25+.75*Math.abs(Math.sin(st.t*(g.sit?3:17)));for(const q of[-1,1]){c.save();c.scale(q*f,1);const u=blob(5,-4,5,4.4,-.5),l=blob(4,2.6,3.4,3,.5);line(u,2.8);line(l,2.8);fill(u,'#ff9fc0');fill(l,'#ffd65c');c.restore()}const b=blob(0,-.6,1.2,4.6);fill(b,INK);c.globalAlpha=1}
}
function parts(dt){
 for(const p of P){
  p.t+=dt;const k=p.t/p.life;if(k>=1)continue;const e=Math.exp(-p.drag*dt);p.vx*=e;p.vy=p.vy*e+p.g*dt;p.x+=p.vx*dt;p.y+=p.vy*dt;p.r+=p.vr*dt;
  place(1,p.x,p.y);c.globalAlpha=k>.6?(1-k)/.4:1;c.fillStyle=p.c||'#fff';const s=p.s;
  if(p.k==='petal'){c.rotate(p.r);c.scale(1,.45+.5*Math.abs(Math.sin(p.t*5+s)));c.beginPath();c.moveTo(0,-s);c.bezierCurveTo(s,-s,s,s*.7,0,s);c.bezierCurveTo(-s,s*.7,-s,-s,0,-s);c.fill()}
  else if(p.k==='coin'){c.rotate(p.r*.2);c.scale(Math.max(.2,Math.abs(Math.cos(p.r))),1);const q=blob(0,0,s,s);line(q,2.6);fill(q,'#ffd04a');c.fillStyle='#c98a1e';c.fillRect(-s*.28,-s*.28,s*.56,s*.56)}
  else if(p.k==='spark'||p.k==='rocket'){c.globalAlpha=p.k==='spark'?1-k*k:1;c.lineCap='round';c.lineWidth=s;c.strokeStyle=p.c;c.beginPath();c.moveTo(0,0);c.lineTo(-p.vx*.05,-p.vy*.05);c.stroke()}
  else if(p.k==='bub'){c.translate(Math.sin(p.t*3+p.r)*5,0);c.beginPath();c.arc(0,0,s*Math.min(1,p.t*4),0,TAU);c.fillStyle='rgba(216,243,255,.35)';c.fill();c.lineWidth=1.8;c.strokeStyle='#eefaff';c.stroke();c.beginPath();c.arc(0,0,s*.62,PI*1.1,PI*1.45);c.stroke()}
  else if(p.k==='note'){c.rotate(Math.sin(p.t*5)*.25);c.fillStyle=p.c;fill(blob(-s*.14,s*.2,s*.2,s*.15,-.4),p.c);c.fillRect(s*.01,-s*.5,s*.09,s*.7);c.beginPath();c.moveTo(s*.05,-s*.5);c.quadraticCurveTo(s*.4,-s*.36,s*.3,0);c.quadraticCurveTo(s*.28,-s*.2,s*.05,-s*.26);c.fill()}
  else if(p.k==='flame'){for(const[m,col]of[[1,k<.35?'#ffb53e':'#ff7a1a'],[.55,k<.6?'#fff0b0':'#ffd65c']]){c.fillStyle=col;c.beginPath();c.arc(0,0,s*m*(.7+k*.7)*(1-k*k*.7),0,TAU);c.fill()}}
  else if(p.k==='pop'){c.rotate(p.r);const q=[[-s*.5,0],[s*.5,-s*.1],[0,-s*.6]];for(const i of q)line(blob(i[0],i[1],s*.6,s*.6),2.6);for(const i of q)fill(blob(i[0],i[1],s*.6,s*.6),'#fff6dc');fill(blob(0,-s*.1,s*.3,s*.3),'#ffd45c')}
  else if(p.k==='puff'){c.globalAlpha*=.85;c.beginPath();c.arc(0,0,s*(.5+k),0,TAU);c.fill()}
  else if(p.k==='heart'){const q=s*Math.min(1,p.t*7);c.translate(Math.sin(p.t*5)*5,0);c.beginPath();c.moveTo(0,q);c.bezierCurveTo(-q*1.7,-q*.2,-q*.8,-q*1.4,0,-q*.4);c.bezierCurveTo(q*.8,-q*1.4,q*1.7,-q*.2,0,q);c.fill()}
  else if(p.k==='star'){c.rotate(p.r);c.beginPath();for(let i=0;i<10;i++){const a=i*PI/5,q=i%2?s*.45:s;c.lineTo(Math.cos(a)*q,Math.sin(a)*q)}c.fill()}
  else if(p.k==='ring'){c.globalAlpha=1-k;c.lineWidth=6*(1-k)+1;c.strokeStyle=p.c;c.beginPath();c.arc(0,0,s+k*52,0,TAU);c.stroke()}
  else if(p.k==='drop'){c.fillStyle='#5cc3ee';c.beginPath();c.moveTo(0,-s*1.6);c.quadraticCurveTo(s*1.3,s*.4,0,s);c.quadraticCurveTo(-s*1.3,s*.4,0,-s*1.6);c.fill()}
  else if(p.k==='z'){c.rotate(Math.sin(p.t*2)*.2);c.font=`700 ${s+k*12}px "Baloo 2",sans-serif`;c.lineWidth=4;c.strokeStyle='#fff8e4';c.strokeText('z',0,0);c.fillStyle=INK;c.fillText('z',0,0)}
 }
 c.globalAlpha=1;P=P.filter(p=>p.t<p.life);
 const b=S.bub.x;if(b>.03&&st.text){
  place(1,0,0);c.font='700 17px "Baloo 2","Be Vietnam Pro",sans-serif';const tw=c.measureText(st.text).width+26,x=clamp(crown.x,tw/2+8,W-tw/2-8),y=Math.max(46,crown.y-10);
  c.translate(x,y);c.scale(b,b);c.globalAlpha=clamp(b*1.4,0,1);const p=new Path2D;p.roundRect(-tw/2,-38,tw,31,15);const q=new Path2D('M-7 -10L0 0L7 -10Z');line(p,4);line(q,4);fill(p,'#fff');fill(q,'#fff');
  c.fillStyle=st.mood==='angry'?'#c9142b':INK;c.textAlign='center';c.textBaseline='middle';c.fillText(st.text,0,-21);c.textAlign='start';c.textBaseline='alphabetic';c.globalAlpha=1}
}

export const setSurfaces=list=>{
 rects=new Map(list.map(q=>[q.id,{left:q.l,right:q.r,top:q.t,width:q.r-q.l}]));
 const g=st.play,gone=id=>id&&!rects.has(id);
 if(st.home&&!st.carry&&!st.toss&&(gone(st.surf)||(g?.k==='leap'&&(gone(g.to)||gone(g.from))))){st.play=null;st.surf=null;S.ear.v-=12;st.toss={vx:0,vy:0,f:0,hits:0}}
};
export const setScreen=(q,moved)=>{
 work=q;fit();
 if(moved&&!st.home){S.x.x=S.x.t=ax=clamp(st.x,30,W-30);S.y.x=S.y.t=ay=clamp(st.y+40,90,H-6);S.x.v=S.y.v=0}
};
const interactive=()=>st.picking?inPicker():st.home&&(st.menu||st.carry||(st.down&&st.on)||over());
const GRID=32;let shownD=0;
function frameView(){
 const s=scale(),b=[1e9,1e9,-1e9,-1e9],add=(x,y,l,u,d)=>{b[0]=Math.min(b[0],x-l);b[1]=Math.min(b[1],y-u);b[2]=Math.max(b[2],x+l);b[3]=Math.max(b[3],y+d)};
 add(S.x.x,S.y.x-st.z*s,125*s,145*s,30*s+st.z*s);
 if(st.carry||st.swap)add(st.x,st.y,130*s,70*s,150*s);
 if(st.text&&S.bub.x>.03)add(clamp(crown.x,190,Math.max(190,W-190)),Math.max(46,crown.y-10),210,75,30);
 if(st.home&&st.play){const g=st.play;add(g.x,area().y,75*s,120*s,20*s);add(g.x,g.y,75*s,75*s,75*s);if(g.box){add(g.box[0],area().y,0,g.box[2],20*s);add(g.box[1],area().y,0,0,0)}}
 for(const q of P){const m=q.k==='ring'?q.s+60:q.s*2+30;add(q.x,q.y,m,m,m)}
 const down=v=>Math.floor(v/GRID)*GRID,l=down(clamp(b[0],0,W)),t=down(clamp(b[1],0,H)),need=(v,max)=>Math.min(Math.ceil(max/GRID)*GRID,Math.ceil(v/GRID)*GRID+GRID);
 const w=need(clamp(b[2],0,W)-l,W),h=need(clamp(b[3],0,H)-t,H);
 small=w*h<VW*VH*.6?small+1:0;
 if(w>VW||h>VH||small>90){VW=small>90?w:Math.max(w,VW);VH=small>90?h:Math.max(h,VH);small=0;cv.width=Math.round(VW*D);cv.height=Math.round(VH*D);cv.style.width=VW+'px';cv.style.height=VH+'px';if(shownD!==D){shownD=D;cv.style.display='none';void cv.offsetWidth;cv.style.display=''}}
 if(l!==OX||t!==OY||!cv.style.transform){OX=l;OY=t;cv.style.transform=`translate(${OX}px,${OY}px)`}
}
let bedKey='';
function drawBed(){
 const lit=night(),key=st.home?[st.animal,st.size,D,den(),floor(),lit].join():'';
 if(key===bedKey)return;
 bedKey=key;bed.hidden=!key;if(!key)return;
 const s=scale(),px=devicePixelRatio||1,snap=v=>Math.floor(v*px)/px,w=Math.ceil(136*s),h=Math.ceil((HOME_TOP+10)*s),x=snap(den()-68*s),y=snap(floor()-HOME_TOP*s),keep=[OX,OY];
 bed.width=Math.ceil(w*D);bed.height=Math.ceil(h*D);bed.style.width=bed.width/D+'px';bed.style.height=bed.height/D+'px';bed.style.transform=`translate(${x}px,${y}px)`;
 c=ground;OX=x;OY=y;place(s,den(),floor());lawn();c.save();c.scale(1,.98);drawHome(c,st.animal,lit);c.restore();c=main;[OX,OY]=keep;
}
function draw(dt){
 frameView();c.setTransform(1,0,0,1,0,0);c.clearRect(0,0,cv.width,cv.height);
 if(st.home&&st.play){c.lineJoin='round';trick(st.play.k)?.back?.(st.play,scale(),area());c.globalAlpha=1}
 const duck=st.home&&st.play?.duck>0;if(duck){place(1,0,0);c.save();c.beginPath();c.rect(OX,OY,VW,bottom()-OY);c.clip()}
 goat();if(duck)c.restore();
 if(st.home&&st.play)toys(scale());parts(dt);drawBed();
}
const picker=$('picker'),cards=new Map;
const inPicker=()=>{const b=picker.getBoundingClientRect();return st.x>=b.left&&st.x<=b.right&&st.y>=b.top&&st.y<=b.bottom};
let aimed='',aimedAt=0;
function aim(){
 const id=document.elementFromPoint(st.x,st.y)?.closest('[data-a]')?.dataset.a||'';if(id===aimed)return;
 const old=aimed;aimed=id;aimedAt=performance.now();if(old)portrait(old,0);
 for(const[k,q]of cards)q.card.classList.toggle('aim',k===id)}
const CARD=[132,118];
function portrait(id,t){
 const g=cards.get(id).view,keep={st:{...st},w:{...w},all:all.map(q=>[q.x,q.t,q.v]),at:[OX,OY,ax,ay],spots:[nose,eyeP,crown,foot]},on=t>0&&!calm;
 Object.assign(st,{animal:id,mood:'happy',swap:false,home:false,carry:false,toss:null,play:null,charge:0,act:'',dizzy:0,squint:0,chew:false,size:1.02,t,gait:0,z:on?Math.abs(Math.sin(t*6))*7:0,vz:0,x:900,y:-300});
 Object.assign(w,{happy:1,tired:0,angry:0,sick:0});
 for(const q of all)q.x=q.v=0;
 Object.assign(S.dir,{x:1});S.lid.x=S.smile.x=S.joy.x=1;S.brow.x=-.1;S.ear.x=-.25+(on?Math.sin(t*12)*.14:0);S.head.x=-.06+(on?Math.sin(t*6)*.08:0);S.tail.x=on?Math.sin(t*20)*.5:0;
 S.x.x=CARD[0]/2-7;S.y.x=CARD[1]-9;OX=OY=0;c=g;
 g.setTransform(1,0,0,1,0,0);g.clearRect(0,0,g.canvas.width,g.canvas.height);goat();
 c=main;Object.assign(st,keep.st);Object.assign(w,keep.w);all.forEach((q,i)=>{[q.x,q.t,q.v]=keep.all[i]});[OX,OY,ax,ay]=keep.at;[nose,eyeP,crown,foot]=keep.spots}
export function openPicker(){
 if(st.picking)return;
 if(st.down)up();shut();st.picking=true;aimed='';document.documentElement.classList.add('picking');
 picker.innerHTML=`<h1>Bạn tuổi con gì?</h1><div id="animals">${Object.entries(ANIMALS).map(([id,a])=>`<button type="button" data-a="${id}" aria-pressed="${id===st.animal}"><canvas></canvas><b>${a.year}</b><span>${a.label}</span></button>`).join('')}</div><label id="startup"><input type="checkbox" role="switch">Khởi động cùng máy</label><button type="button" id="keep">Giữ ${ANIMALS[st.animal].label}</button>`;
 const box=picker.querySelector('#startup input'),show=on=>{box.checked=on};onStartup().then(show);box.onchange=()=>onStartup(box.checked).then(show);
 picker.hidden=false;cards.clear();
 for(const card of picker.querySelectorAll('[data-a]')){const v=card.querySelector('canvas');v.width=CARD[0]*D;v.height=CARD[1]*D;cards.set(card.dataset.a,{card,view:v.getContext('2d')});portrait(card.dataset.a,0)}
 save()}
picker.onclick=e=>{
 const b=e.target.closest('button');if(!b)return;
 picker.hidden=true;st.picking=false;st.chosen=true;document.documentElement.classList.remove('picking');
 setAnimal(b.dataset.a||st.animal);wake();save();
 if(b.dataset.a)later(.05,()=>{jump(400);petals(14);hearts(3);st.grin=1.2;say('Be be!',1.6)})};
let last=0,wanted=false,pace=16,seen=0,slow=0,frozen=0,wait=0;
export const hold=age=>{frozen=performance.now()+380-age};
const moving=()=>S.run.x>.05||Math.hypot(S.x.t-S.x.x,S.y.t-S.y.x)>1;
const rest=()=>{
 if(st.home&&st.sleep&&!st.carry&&!st.toss&&!st.down&&!moving())return 50;
 if(st.picking||st.swap||st.carry||st.toss||st.down||st.play||st.act||st.z>0||P.length||moving()||(!st.home&&(st.chase||st.idle<1.5)))return 0;
 return st.sleep?80:33};
function frame(now){
 const eased=wait;wait=now<frozen?0:rest();if(wait)setTimeout(requestAnimationFrame,wait-24,frame);else requestAnimationFrame(frame);
 if(st.picking){last=now;if(aimed)portrait(aimed,(now-aimedAt)/1000+.001);const q=interactive();if(q!==wanted){wanted=q;onInteractive(q)}return}
 if(now<frozen&&!st.swap&&!st.down){last=seen=now;const q=interactive();if(q!==wanted){wanted=q;onInteractive(q)}return}
 if(lite){
  if(!eased)pace=mix(pace,Math.min(now-seen,100),.02);seen=now;if(pace>22)slow=now+30000;
  const still=st.home&&!st.play&&!st.carry&&!st.toss&&!moving()&&!P.length;
  if((still||(weak||now<slow)&&!st.swap)&&now-last<30)return;
 }
 if(now-last<rest()-9)return;
 const raw=(now-last)/1000;last=now;if(raw<=0)return;const dt=Math.min(raw,.1);
 brain(dt);draw(dt);
 const q=interactive();if(q!==wanted){wanted=q;onInteractive(q)}
}
export const debug={lite,weak,isSlow:()=>last<slow,st,S,play,choose,brain,draw,setAnimal,area,parts:()=>P.length,view:()=>[OX,OY,VW,VH]};
let onInteractive=()=>{},onStartup=async()=>false;
export const start=(state,interact,startup)=>{
 onState=state;onInteractive=interact;onStartup=startup;save();if(!st.chosen)openPicker();
 requestAnimationFrame(t=>{last=seen=t;requestAnimationFrame(frame)});
 later(.6,()=>say('Chúc mừng năm mới!',2.4));
};
