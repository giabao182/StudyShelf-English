/* Bilingual StudyShelf presentation. Author with the locally downloaded Anthropic pptx skill.
   Run: node docs/submission/slides/build-decks.cjs
   Dependencies are isolated in tmp/deck-build/node_modules. No application data is changed. */
const pptxgen = require('../../../tmp/deck-build/node_modules/pptxgenjs');
const fs = require('fs');
const path = require('path');
const ROOT = path.resolve(__dirname, '../../..');
const OUT = path.join(__dirname, 'output');
const ASSETS = path.join(__dirname, 'assets');
fs.mkdirSync(OUT, {recursive:true});
const C={green:'183C31',paper:'FAF8F2',gold:'93612C',ink:'243B32',muted:'5E6D65',pale:'EDF2E9',line:'D9DFD7',white:'FFFFFF',red:'A52D31'};
const W=13.333333,H=7.5;
const orders=[60,90,130,170,210,270,350,480,620,750,850,1000];
const profits=orders.map(n=>(n*85000-14000000)/1e6);
const example=JSON.parse(fs.readFileSync(path.join(ASSETS,'worked-example.json'),'utf8'));
const manifest={created:'2026-11-13',sourceRevision:'627125c',skillRevision:'2c5958ecac7cee2b583967a2c4981d0f4a75c579',orders,profits,annualOrders:4980,annualRevenueVnd:1743000000,annualOperatingProfitVnd:255300000,exampleSummary:example.result.summary,decks:[]};

async function build(lang){
 const p=new pptxgen();p.layout='LAYOUT_WIDE';p.author='Group Hello World';p.subject='Electronic Commerce CO3027, Semester 261';p.title='StudyShelf English';p.company='HCMUT';p.lang=lang==='VI'?'vi-VN':'en-US';
 p.theme={headFontFace:'Cambria',bodyFontFace:'Arial',lang:p.lang};
 const tr=(en,vi)=>lang==='VI'?vi:en;
 let count=0;const slideTexts=[];
 function text(s,v,x,y,w,h,size=17,color=C.ink,bold=false,extra={}){s.addText(v,{x,y,w,h,fontFace:'Arial',fontSize:size,color,bold,margin:0,breakLine:false,valign:'top',paraSpaceAfterPt:7,...extra});slideTexts.push({slide:count,text:typeof v==='string'?v:JSON.stringify(v)});}
 function rect(s,x,y,w,h,fill,line=fill,extra={}){s.addShape(p.ShapeType.rect,{x,y,w,h,fill:{color:fill},line:{color:line,width:0.6},...extra});}
 function line(s,x1,y1,x2,y2,color=C.line,arrow=false){s.addShape(p.ShapeType.line,{x:x1,y:y1,w:x2-x1,h:y2-y1,line:{color,width:1.5,...(arrow?{endArrowType:'triangle'}:{})}});}
 function label(s,v,x,y,w,color=C.gold){text(s,v,x,y,w,.25,11,color,true,{charSpacing:1.5});}
 function title(s,v,dark=false){text(s,v,.62,.54,12.05,.98,31,dark?C.paper:C.green,true,{fontFace:'Cambria',breakLine:false});}
 function base(v,{dark=false,section='',appendix=false}={}){const s=p.addSlide();if(process.env.DECK_NO_CHARTS)s.addChart=()=>{};if(process.env.DECK_NO_NOTES)s.addNotes=()=>{};if(process.env.DECK_NO_TABLES)s.addTable=()=>{};count++;s.background={color:dark?C.green:C.paper};title(s,v,dark);text(s,appendix?tr('APPENDIX','PHỤ LỤC'):section,.64,7.07,10,.2,9,dark?'CFDCCF':C.muted);text(s,String(count).padStart(2,'0'),12.1,7.03,.6,.25,10,dark?C.paper:C.muted,false,{align:'right'});return s;}
 function note(s,body,refs=[]){s.addNotes(`${body}\n\n${tr('Sources','Nguồn')}:\n${refs.join('\n')}\n\n${tr('Scope: source checkout 627125c. Planning assumptions are not observed sales. UI captures use frontend source with intercepted local demo responses and no live database. Prepared 13 November 2026.','Phạm vi: source tại revision 627125c. Giả định kế hoạch chưa phải doanh số thực tế. Ảnh dùng source frontend với phản hồi demo cục bộ, không kết nối database thật. Biên soạn ngày 13/11/2026.')}`);}
 function para(s,head,body,x,y,w=3.6){text(s,head,x,y,w,.45,20,C.green,true);text(s,body,x,y+.6,w,1.25,16.5,C.ink);}
 function stat(s,value,cap,x,y,w=3.6,dark=false){text(s,value,x,y,w,.65,36,dark?C.paper:C.green,true,{fontFace:'Cambria'});text(s,cap,x,y+.8,w,.65,14,dark?'DCE6DA':C.muted);}
 function table(s,rows,x,y,widths,fontSize=14,rowH=.48){const h=rows.length*rowH;const cellMargin=rowH<.4?2:7;
  const localized=v=>{let a=String(v);if(lang==='VI'){if(/^[−-]?\d[\d,]*\.\d+$/.test(a)){const n=Number(a.replace('−','-').replace(/,/g,''));a=n.toLocaleString('vi-VN',{minimumFractionDigits:2,maximumFractionDigits:2});}else a=a.replace(/\b\d{1,3}(?:,\d{3})+\b/g,m=>m.replace(/,/g,'.'));}return a;};
  s.addTable(rows.map((r,i)=>r.map(v=>({text:localized(v),options:{fill:i===0?C.green:(i%2?C.white:C.pale),color:i===0?C.white:C.ink,bold:i===0,margin:cellMargin}}))),{x,y,w:widths.reduce((a,b)=>a+b,0),h,colW:widths,rowH,fontFace:'Arial',fontSize,border:{type:'solid',color:C.line,pt:.5},margin:cellMargin,autoPage:false,verbose:false,valign:'middle'});
 }
 function pic(s,name,x,y,w,h){const imagePath=path.join(ASSETS,name+'.png');rect(s,x-.035,y-.035,w+.07,h+.07,C.white,C.line);const ratio=1440/1000;const iw=Math.min(w,h*ratio),ih=iw/ratio;s.addImage({path:imagePath,x:x+(w-iw)/2,y:y+(h-ih)/2,w:iw,h:ih});}
 function uiCaption(s,x=.65,y=6.65,w=12){text(s,tr('Frontend rendered with local demo fixtures. Vietnamese UI retained. No live MySQL or payment verification.','Giao diện từ source frontend với dữ liệu demo cục bộ. Không phải xác minh MySQL hoặc thanh toán thật.'),x,y,w,.28,10,C.muted);}
 function band(s,msg,x,y,w){rect(s,x,y,w,.73,C.pale);text(s,msg,x+.18,y+.15,w-.36,.56,15,C.green,true);}

 // 01
 {
 const s=base('StudyShelf English',{dark:true});
 text(s,tr('VIETNAM NATIONAL UNIVERSITY HCMC · HO CHI MINH CITY UNIVERSITY OF TECHNOLOGY','ĐẠI HỌC QUỐC GIA TP.HCM · TRƯỜNG ĐẠI HỌC BÁCH KHOA'),.7,.18,11.9,.25,10,'DCE6DA',true);
 text(s,tr('Choose books that fit\nyour goal, time and budget','Chọn sách phù hợp\nmục tiêu, thời gian và ngân sách'),.7,1.65,8.5,1.6,38,C.paper,true,{fontFace:'Cambria'});
 text(s,tr('A B2C bookstore with explainable book bundles','Website B2C bán sách tiếng Anh với combo có giải thích'),.75,3.55,8.0,.8,20,'DCE6DA');
 const covers=[['GRAMMAR',C.paper,C.green,9.3,2.0],['VOCABULARY','C3D0B9',C.green,10.05,2.5],['PRACTICE',C.gold,C.white,10.8,3.0]];
 for(const [v,fill,color,x,y] of covers){rect(s,x,y,1.65,2.35,fill);text(s,v,x+.15,y+.35,1.35,.6,13,color,true);text(s,'StudyShelf',x+.15,y+1.85,1.35,.25,10,color);}
 text(s,'Electronic Commerce (CO3027) · Semester 261 · CC01 · Group Hello World',.75,5.22,11.7,.35,15,C.paper,true);
 text(s,tr('Instructor: Nguyễn Thị Ái Thảo','Giảng viên: Nguyễn Thị Ái Thảo'),.75,5.73,11.5,.3,14,'DCE6DA');
 text(s,'Đồng Gia Bảo (2352087) · Tán Khánh Phong (2352911) · Nguyễn Minh Khôi (2352619)',.75,6.18,11.7,.4,13,C.paper);
 note(s,tr('Introduce the project as a student prototype for buying physical English-learning books. The deck has 16 main slides followed by reference appendices. The school is Vietnam National University Ho Chi Minh City, Ho Chi Minh City University of Technology.','Giới thiệu đây là prototype đồ án bán sách tiếng Anh bản in. Có 16 slide chính và phần phụ lục để phản biện. Trường Đại học Bách Khoa, Đại học Quốc gia TP.HCM.'),['Original supplied 25-page PDF, page 1','README.md']);
 }
 // 02
 {
 const s=base(tr('The starting problem is choosing a suitable set','Vấn đề khởi đầu là chọn được bộ sách phù hợp'),{section:tr('CUSTOMER AND PROBLEM','KHÁCH HÀNG VÀ VẤN ĐỀ')});
 const pain=[tr('Which level?','Đúng trình độ?'),tr('Which books belong together?','Sách nào bổ trợ nhau?'),tr('Can I afford and finish them?','Có đủ tiền và thời gian học?')];
 pain.forEach((v,i)=>{text(s,`0${i+1}`,.7,1.9+i*1.17,.6,.5,26,C.gold,true);text(s,v,1.55,1.92+i*1.17,6.0,.65,22,C.green,true);if(i<2)line(s,1.55,2.8+i*1.17,7.7,2.8+i*1.17);});
 rect(s,8.35,1.7,4.25,4.55,C.pale);
 para(s,tr('Proposed first segment','Khách hàng thử nghiệm'),tr('University students buying General English or IELTS books on a limited budget.','Sinh viên tự mua sách General English hoặc IELTS với ngân sách hữu hạn.'),8.65,2.0,3.6);
 text(s,tr('These are hypotheses from desk research. No learner survey result is claimed.','Đây là giả thuyết từ nghiên cứu tài liệu. Chưa khẳng định kết quả khảo sát người học.'),8.65,4.35,3.6,1.35,16,C.gold,true);
 note(s,tr('Separate supported product scope from the first segment to recruit. The prototype supports A1–C1, seven skills and two active goals, but the pilot should recruit a narrow group. Do not cite invented market percentages or willingness to pay.','Tách phạm vi phần mềm hỗ trợ khỏi nhóm khách hàng thử nghiệm đầu tiên. A1–C1, bảy kỹ năng và hai mục tiêu là phạm vi kỹ thuật. Pilot cần tuyển nhóm hẹp. Chưa có bằng chứng về mức sẵn sàng trả tiền.'),['docs/report/01-market-research.md','Back-end/src/config/recommendationRules.js']);
 }
 // 03
 {
 const s=base(tr('A 500,000 VND budget produces a 350,000 VND set','Ngân sách 500.000đ tạo bộ sách 350.000đ'),{section:tr('WORKED EXAMPLE','VÍ DỤ TÍNH TỪ SOURCE')});
 text(s,tr('Illustrative learner profile','Hồ sơ người học minh họa'),.7,1.65,5,.4,20,C.green,true);
 table(s,[[tr('Input','Đầu vào'),tr('Value','Giá trị')],[tr('Goal and level','Mục tiêu và trình độ'),'GENERAL / B1'],[tr('Skills','Kỹ năng'),'GRAMMAR + VOCABULARY'],[tr('Book budget','Ngân sách sách'),'500,000 VND'],[tr('Available time','Quỹ thời gian'),tr('180 days × 60 min = 180 h','180 ngày × 60 phút = 180 giờ')]],.7,2.25,[2.1,3.5],15,.55);
 text(s,tr('Selected by the current recommender','Kết quả từ recommender hiện tại'),7.05,1.65,5.5,.45,20,C.green,true);
 text(s,'English Idioms in Use Intermediate, Second Edition',7.05,2.45,5.4,.65,19,C.green,true);
 text(s,tr('140,000 VND · Vocabulary · 25 h','140.000đ · Từ vựng · 25 giờ'),7.05,3.15,5.4,.4,16,C.muted);
 text(s,'English Grammar in Use, Fifth Edition',7.05,3.92,5.4,.65,19,C.green,true);
 text(s,tr('210,000 VND · Grammar · 60 h','210.000đ · Ngữ pháp · 60 giờ'),7.05,4.62,5.4,.4,16,C.muted);
 band(s,tr('2 books · 350,000 VND · 85 h · both requested skill tags covered','2 sách · 350.000đ · 85 giờ · phủ hai nhãn kỹ năng yêu cầu'),.7,5.7,11.9);
 text(s,tr('Computed from the 32-edition seed. Prices and study minutes are demo/editorial inputs. Shipping is extra.','Tính từ seed 32 edition. Giá là dữ liệu demo, thời lượng là ước tính biên tập. Chưa gồm phí giao hàng.'),.7,6.62,12,.3,10,C.muted);
 note(s,tr('This is a new deterministic algorithm execution, not an interview or measured learning outcome. The available time is 10,800 minutes and the selected set uses 5,100. It leaves 150,000 VND of the book budget unused. Coverage means the union of metadata skill tags. It does not imply language mastery or a guaranteed IELTS score. IDs were assigned locally to CSV editions for this reproducible example.','Đây là lần chạy thuật toán mới trên dữ liệu CSV, không phải kết quả phỏng vấn hay hiệu quả học tập. Quỹ thời gian 10.800 phút, tổ hợp dùng 5.100 phút, dư ngân sách sách 150.000đ. Độ phủ là hợp các nhãn kỹ năng trong metadata, không phải mức thành thạo. ID được gán cục bộ cho edition trong CSV.'),['docs/data/english-books.csv','Back-end/src/services/recommendation/selectBundle.js','tmp/deck-build/worked-example.json']);
 }
 // 04
 {
 const s=base(tr('Learners can inspect the reasons and change a book','Người học xem lý do và đổi sách trong combo'),{section:tr('RECOMMENDATION EXPERIENCE','TRẢI NGHIỆM GỢI Ý')});
 pic(s,'bundle',.7,1.7,6.05,4.48);pic(s,'alternatives',7.15,1.7,5.45,3.82);
 text(s,tr('Price, minutes, skill tags and purchase actions','Giá, thời lượng, nhãn kỹ năng và thao tác mua'),.7,6.27,6.15,.3,14,C.green,true);
 text(s,tr('Each edit is checked again against budget, time and prerequisites.','Mỗi thay đổi được kiểm tra lại ngân sách, thời gian và tiên quyết.'),7.15,5.8,5.4,.65,17,C.green,true);
 uiCaption(s);
 note(s,tr('Show how the user can inspect the bundle before buying and choose an alternative. The modal and bundle page are real React components rendered with local intercepted API responses. Alternative candidates are computed by the backend recommendation module on the same local catalog. This capture is not a live HTTP/MySQL integration result.','Giới thiệu khả năng xem combo trước khi mua và chọn sách thay thế. Modal và trang combo là component React thật, API được thay bằng phản hồi demo cục bộ. Danh sách thay thế được tính bằng module recommender. Không dùng ảnh này để chứng minh tích hợp HTTP/MySQL.'),['my-app/src/pages/BundlePage/BundlePage.jsx','my-app/src/components/recommendation/AlternativeModal.jsx','Back-end/src/services/recommendation/evaluateBundle.js']);
 }
 // 05
 {
 const s=base(tr('Browsing and guided selection share one storefront','Duyệt sách và chọn theo mục tiêu trong cùng cửa hàng'),{section:tr('UI/UX','UI/UX')});
 pic(s,'home',.7,1.6,5.8,4.25);pic(s,'catalog',6.87,1.6,5.8,4.25);
 text(s,tr('Homepage','Trang chủ'),.7,5.95,5.8,.35,20,C.green,true);
 text(s,tr('Browse books or request a personalized set.','Tự khám phá tủ sách hoặc yêu cầu gợi ý.'),.7,6.4,5.8,.32,14,C.ink);
 text(s,tr('Product listing','Danh sách sách'),6.87,5.95,5.8,.35,20,C.green,true);
 text(s,tr('Search, learning filters and sorting in the URL.','Tìm kiếm, lọc học tập, sắp xếp lưu trên URL.'),6.87,6.4,5.8,.32,14,C.ink);
 // concise captions keep within the bottom margin
 uiCaption(s,.7,6.84,11.9);
 note(s,tr('Explain the decision behind each screen instead of listing controls. Browsing serves users who know a title. Guided selection serves users with a goal but no book list. Product details and cart are in Appendix A. Current UI fonts are Lora and Plus Jakarta Sans/Be Vietnam Pro as defined in CSS. Full accessibility compliance has not been established.','Giải thích lý do thiết kế: người biết tên sách có thể tự duyệt, người có mục tiêu nhưng chưa biết mua gì dùng gợi ý. Chi tiết sách và giỏ hàng nằm ở phụ lục A. CSS hiện dùng Lora và Plus Jakarta Sans/Be Vietnam Pro. Chưa có audit đầy đủ để tuyên bố đạt WCAG.'),['my-app/src/pages/HomePage/HomePage.jsx','my-app/src/pages/ProductsPage/ProductsPage.jsx','my-app/src/index.css','docs/ui/accessibility-check.md']);
 }
 // 06
 {
 const s=base(tr('Checkout confirms the full amount before ordering','Checkout xác nhận tổng tiền trước khi đặt hàng'),{section:tr('UI/UX AND COMMERCE','UI/UX VÀ GIAO DỊCH')});
 pic(s,'checkout',.7,1.65,7.2,4.88);
 const labels=[tr('Recipient and address','Người nhận và địa chỉ'),tr('Delivery, coupon and payment','Giao hàng, coupon, thanh toán'),tr('Review the current quote','Kiểm tra báo giá hiện tại')];
 labels.forEach((v,i)=>{text(s,String(i+1),8.5,1.95+i*.92,.45,.45,25,C.gold,true);text(s,v,9.1,2.0+i*.92,3.45,.65,18,C.green,true);});
 band(s,tr('350,000 books + 30,000 shipping\n= 380,000 VND payable','350.000đ sách + 30.000đ ship\n= 380.000đ phải trả'),8.48,4.98,4.1);
 text(s,tr('COD or simulated payment. Direct bundle checkout preserves the ordinary cart.','COD hoặc thanh toán mô phỏng. Mua combo trực tiếp giữ nguyên giỏ hàng cũ.'),8.48,5.95,4.05,.75,15,C.ink);
 uiCaption(s,.7,6.77,12);
 note(s,tr('The book budget applies to books only. Shipping is displayed separately. The server service recalculates prices, validates availability and checks the expected quote again when committing an order. SIMULATED is an explicit demo mode with success/failure/cancel/retry actions on the order page. No real payment gateway or carrier API is integrated. The screenshot uses fixture quote responses.','Ngân sách học liệu chỉ tính tiền sách. Ship được công khai riêng. Service server tính lại giá, kiểm tra tồn kho và expected quote khi ghi đơn. SIMULATED là chế độ demo có thành công/thất bại/hủy/thử lại ở trang đơn. Chưa tích hợp cổng thanh toán hay hãng vận chuyển thật. Ảnh dùng báo giá fixture.'),['Back-end/src/services/checkoutService.js','Back-end/src/services/pricingService.js','Back-end/src/services/paymentService.js']);
 }
 // 07
 {
 const s=base(tr('Our positioning connects book selection to purchase','Định vị kết nối việc chọn sách với quyết định mua'),{section:tr('ALTERNATIVES AND POSITIONING','LỰA CHỌN THAY THẾ VÀ ĐỊNH VỊ')});
 table(s,[[tr('Option','Lựa chọn'),tr('Observed role','Vai trò quan sát'),tr('What we learn','Bài học cho dự án')],['FAHASA',tr('Vietnamese retailer with an English-book category','Nhà bán lẻ Việt Nam có danh mục sách tiếng Anh'),tr('Make search, price and product comparison easy','Tìm kiếm, giá và so sánh sản phẩm phải dễ')],['Cambridge English Shop',tr('Publisher catalog with IELTS and skill materials','Catalog nhà xuất bản có tài liệu IELTS và kỹ năng'),tr('Record title, ISBN and edition carefully','Chuẩn hóa tên, ISBN và edition')],['StudyShelf prototype',tr('32 sourced editions and constraint-based selection','32 edition có nguồn và chọn theo ràng buộc'),tr('Explain fit, check constraints and enable checkout','Giải thích độ phù hợp, kiểm tra ràng buộc, hỗ trợ mua')]],.7,1.85,[2.45,4.7,4.75],16,.86);
 band(s,tr('Proposed advantage: fewer selection decisions, with explicit constraints and reasons','Lợi thế cần kiểm chứng: giảm việc tự ghép sách nhờ ràng buộc và lời giải thích'),.7,5.65,11.9);
 text(s,tr('Observed pages only. Other sites’ bundle and personalization capabilities were not fully assessed.','Chỉ dựa trên các trang đã xem. Chưa đánh giá toàn bộ khả năng combo/cá nhân hóa của website khác.'),.7,6.62,11.9,.3,11,C.muted);
 note(s,tr('FAHASA is a local retail alternative; Cambridge is a publisher reference and is not an equivalent Vietnamese retail competitor. Do not claim that either site lacks personalization or bundles. The proposed differentiation must be tested with learners using the same task and book information. Pages were reviewed on 13 November 2026.','FAHASA là lựa chọn mua lẻ trong nước, Cambridge là nguồn tham khảo nhà xuất bản, không phải đối thủ bán lẻ Việt Nam tương đương. Không kết luận họ không có cá nhân hóa/combo. Cần thử nghiệm cùng nhiệm vụ để kiểm chứng lợi thế đề xuất.'),['https://www.fahasa.com/sach-trong-nuoc/sach-hoc-ngoai-ngu/tieng-anh.html','https://shop.cambridge.org/english/exam/ielts','docs/report/01-market-research.md']);
 }
 // 08
 {
 const s=base(tr('The business model is direct retail of physical books','Mô hình kinh doanh là bán lẻ sách bản in trực tiếp'),{section:'BUSINESS MODEL CANVAS'});
 const cells=[
 [tr('Partners','Đối tác'),tr('Book suppliers, carriers, hosting. Proposed relationships.','Nhà cung cấp sách, giao vận, hosting. Quan hệ dự kiến.')],
 [tr('Activities','Hoạt động'),tr('Maintain catalog and metadata. Sell, pack, deliver and support.','Duy trì catalog, metadata. Bán, đóng gói, giao hàng, hỗ trợ.')],
 [tr('Resources','Nguồn lực'),tr('Book stock, metadata, rules, software and team.','Sách tồn kho, metadata, quy tắc, phần mềm và nhóm.')],
 [tr('Value','Giá trị'),tr('A set fitting the learner’s constraints, with reasons and study order.','Bộ sách theo ràng buộc, có lý do lựa chọn và thứ tự học.')],
 [tr('Relationships','Quan hệ khách hàng'),tr('Profiles, wishlist and order history. Support planned for pilot.','Hồ sơ, yêu thích, lịch sử đơn. Hỗ trợ dự kiến khi pilot.')],
 [tr('Customers','Khách hàng'),tr('Students studying General English or IELTS on a limited budget.','Sinh viên học General English hoặc IELTS, ngân sách hữu hạn.')],
 [tr('Channels','Kênh'),tr('Website, student communities, search content and short videos.','Website, cộng đồng sinh viên, nội dung tìm kiếm, video ngắn.')],
 [tr('Revenue','Doanh thu'),tr('Book sales after discounts. Shipping collected separately.','Tiền bán sách sau giảm giá. Phí giao hàng thu riêng.')],
 [tr('Costs','Chi phí'),tr('Procurement, packaging, fees, returns and fixed operations.','Nhập sách, đóng gói, phí, hoàn trả và vận hành cố định.')]
 ];
 cells.forEach(([h,b],i)=>{const x=.7+(i%3)*4.08,y=1.7+Math.floor(i/3)*1.6;rect(s,x,y,3.82,1.38,i===3?C.green:C.white,i===3?C.green:C.line);text(s,h,x+.18,y+.14,3.45,.32,18,i===3?C.white:C.green,true);text(s,b,x+.18,y+.59,3.45,.67,14.2,i===3?C.paper:C.ink);});
 note(s,tr('All nine BMC blocks are retained. The business is B2C direct retail, not a multi-seller marketplace. A bundle is a merchandising format for the same book-sales revenue, not an independent subscription or commission stream. No supplier or logistics contract is claimed.','Giữ đủ chín ô BMC. Đây là B2C bán trực tiếp, không phải sàn nhiều người bán. Combo là hình thức bán sách, không phải dòng doanh thu thuê bao hay hoa hồng riêng. Chưa khẳng định có hợp đồng với nhà cung cấp/giao vận.'),['Original supplied PDF, page 6','docs/report/01-project-and-bmc.md']);
 }
 // 09
 {
 const s=base(tr('Bundle value comes from selection and clarity','Giá trị combo nằm ở cách chọn sách và sự minh bạch'),{section:tr('REVENUE, PRICING AND OPERATIONS','DOANH THU, GIÁ VÀ VẬN HÀNH')});
 stat(s,tr('Book sales','Bán sách'),tr('Main revenue after valid discounts','Doanh thu chính sau giảm giá hợp lệ'),.7,1.8,5.3);
 text(s,tr('Bundle price = sum of book prices − valid coupon','Giá combo = tổng giá từng sách − coupon hợp lệ'),.7,3.5,5.45,.9,24,C.green,true);
 text(s,tr('Recommendations are free. No automatic bundle discount is assumed. Shipping is excluded from book AOV.','Gợi ý miễn phí. Không mặc định combo được giảm giá. AOV sách không tính phí giao hàng.'),.7,4.8,5.4,1.2,18,C.ink);
 const ops=[tr('Verify suppliers and purchase terms','Xác minh nhà cung cấp và giá nhập'),tr('Keep a small pilot stock, subject to funding','Dự kiến giữ tồn kho nhỏ theo vốn pilot'),tr('Pack orders and rehearse returns','Diễn tập đóng gói và xử lý hoàn trả')];
 text(s,tr('Proposed pilot operation','Vận hành pilot đề xuất'),7.1,1.8,5.3,.5,23,C.green,true);
 ops.forEach((v,i)=>{text(s,`${i+1}`,7.12,2.65+i*.98,.45,.4,23,C.gold,true);text(s,v,7.8,2.68+i*.98,4.6,.7,18,C.ink);});
 band(s,tr('Pricing check: compare the same ISBN/edition and protect contribution','Kiểm tra giá: so cùng ISBN/edition, bảo vệ lãi góp'),7.1,5.75,5.5);
 note(s,tr('The operational flow is proposed, not proof of signed partners or inventory financing. Inventory and shipping screens are implemented, but real fulfillment must be tested. First-order promotions must be included in net book revenue and contribution. The model assumes no extra revenue from recommendations.','Quy trình vận hành là đề xuất, không phải bằng chứng đã có đối tác hoặc vốn nhập kho. Giao diện kho/giao hàng có triển khai nhưng cần thử vận hành thật. Khuyến mãi phải trừ trong doanh thu sách và lãi góp. Không giả định thu phí gợi ý.'),['Back-end/src/services/pricingService.js','Original supplied PDF, pages 6–8']);
 }
 // 10
 {
 const s=base(tr('Operating break-even is 165 orders per month','Hòa vốn vận hành ở mức 165 đơn mỗi tháng'),{section:tr('UNIT ECONOMICS','KINH TẾ TRÊN MỖI ĐƠN')});
 const cols=[[tr('Net book revenue','Doanh thu sách thuần'),'350,000'],[tr('Variable cost','Biến phí'),'265,000'],[tr('Contribution per order','Lãi góp mỗi đơn'),'85,000']];
 cols.forEach(([cap,val],i)=>{stat(s,tr(val+' VND',val.replace(/,/g,'.')+'đ'),cap,.7+i*4.1,1.85,3.7);});
 text(s,tr('14,000,000 ÷ 85,000 = 164.71','14.000.000 ÷ 85.000 = 164,71'),.7,3.75,7,.8,31,C.green,true,{fontFace:'Cambria'});
 text(s,tr('Round up to 165 orders, or 57.75 million VND in book revenue.','Làm tròn lên 165 đơn, tương ứng 57,75 triệu đồng doanh thu sách.'),.7,4.65,6.4,1.1,20,C.ink);
 table(s,[[tr('Sensitivity','Độ nhạy'),tr('Orders/month','Đơn/tháng')],[tr('Base assumptions','Giả định cơ sở'),'165'],[tr('Procurement cost +10%','Giá vốn nhập sách +10%'),'229'],[tr('Fixed cost +20%','Định phí +20%'),'198']],8,3.55,[3.05,1.55],14,.62);
 band(s,tr('Planning assumptions. Operating break-even does not include recovery of setup and inventory funding.','Giả định kế hoạch. Hòa vốn vận hành chưa bao gồm thu hồi vốn đầu tư và vốn tồn kho.'),.7,6.05,11.9);
 note(s,tr('All amounts are VND. Variable cost comprises procurement 238,000, packaging 8,000, payment/COD reserve 5,250, delivery variance 6,750 and return reserve 7,000. Fixed cost is 14 million per month and includes 3 million of marketing. Do not add the same marketing expense again in the forecast. Procurement +10% adds 23,800 to variable cost, leaving contribution 61,200 and requiring 229 orders.','Đơn vị đồng. Biến phí gồm giá vốn 238.000, đóng gói 8.000, dự phòng thanh toán/COD 5.250, chênh lệch giao hàng 6.750 và hoàn trả 7.000. Định phí 14 triệu đã bao gồm marketing 3 triệu, không cộng lại vào dự phóng. Giá vốn tăng 10% làm lãi góp còn 61.200, cần 229 đơn.'),['Original supplied PDF, pages 8–9','Appendix C: cost assumptions']);
 }
 // 11
 {
 const s=base(tr('The annual forecast depends on 4,980 assumed orders','Dự phóng năm phụ thuộc giả định bán được 4.980 đơn'),{section:tr('FINANCIAL SCENARIO','KỊCH BẢN TÀI CHÍNH')});
 s.addChart(p.ChartType.bar,[{name:tr('Monthly operating profit','Lợi nhuận vận hành tháng'),labels:orders.map((_,i)=>tr('M','T')+(i+1)),values:profits.map(n=>Number(n.toFixed(2)))}],{x:.7,y:1.8,w:8.1,h:4.5,catAxisLabelFontFace:'Arial',catAxisLabelFontSize:11,valAxisLabelFontFace:'Arial',valAxisLabelFontSize:11,valAxisTitle:tr('Million VND','Triệu đồng'),showValAxisTitle:true,valAxisMinVal:-20,valAxisMaxVal:80,valAxisMajorUnit:20,showLegend:false,showTitle:true,title:tr('Monthly operating profit (million VND)','Lợi nhuận vận hành tháng (triệu đồng)'),titleFontFace:'Arial',titleFontSize:17,showValue:true,dataLabelFormatCode:'0.0',dataLabelPosition:'outEnd',dataLabelColor:C.ink,dataLabelFontSize:10,chartColors:[C.green],showCatName:false,catAxisLabelColor:C.muted,valAxisLabelColor:C.muted,valGridLine:{color:C.line,width:.5},catGridLine:{style:'none'},showBorder:false,showCatName:false,showShadow:false,layout:{x:.12,y:.13,w:.85,h:.75},showCatName:false});
 stat(s,tr('VND 1.743bn','1,743 tỷ đồng'),tr('Annual net book revenue','Doanh thu sách thuần năm'),9.25,1.85,3.4);
 stat(s,tr('VND 255.3m','255,3 triệu'),tr('Operating profit before tax','Lợi nhuận vận hành trước thuế'),9.25,3.65,3.4);
 text(s,tr('350,000 VND/order · 85,000 contribution · 14m fixed cost/month','350.000đ/đơn · lãi góp 85.000đ · định phí 14 triệu/tháng'),.7,6.4,11.9,.4,16,C.green,true);
 text(s,tr('Scenario, not actual sales. Excludes tax, setup spending, inventory cash and financing.','Kịch bản, chưa phải doanh số thực tế. Chưa gồm thuế, đầu tư ban đầu, vốn tồn kho và tài trợ.'),.7,6.86,12,.25,10,C.muted);
 note(s,tr('The explicit monthly planning sequence is 60, 90, 130, 170, 210, 270, 350, 480, 620, 750, 850 and 1,000 orders. This formalizes the financial scenario in the supplied PDF. Revenue is orders × 350,000; monthly profit is orders × 85,000 − 14,000,000. First monthly positive result is month 4. The maximum cumulative operating deficit is 18.2 million at month 3, excluding startup funding. The model is not a demand forecast validated by a pilot.','Dãy đơn giả định theo tháng là 60, 90, 130, 170, 210, 270, 350, 480, 620, 750, 850, 1.000. Làm rõ mô hình tài chính trong PDF. Doanh thu = đơn × 350.000, lợi nhuận tháng = đơn × 85.000 − 14 triệu. Tháng 4 bắt đầu dương theo tháng. Thâm hụt lũy kế vận hành lớn nhất 18,2 triệu ở tháng 3, chưa gồm vốn ban đầu. Chưa có pilot chứng minh nhu cầu.'),['Original supplied PDF, page 12','Appendix B: monthly model and scenarios']);
 }
 // 12
 {
 const s=base(tr('Test acquisition before committing to the growth plan','Thử thu hút khách trước khi cam kết tăng trưởng'),{section:tr('MARKETING AND MEASUREMENT','MARKETING VÀ ĐO LƯỜNG')});
 table(s,[[tr('Pilot experiment','Thử nghiệm pilot'),tr('Activity','Hoạt động'),tr('Measure','Cách đo')],[tr('Student communities','Cộng đồng sinh viên'),tr('Permission-based demo to target learners','Demo cho đúng nhóm người học, có đồng ý'),tr('Qualified visits and first completed orders','Lượt truy cập phù hợp và đơn đầu hoàn tất')],[tr('Search content','Nội dung tìm kiếm'),tr('Guide to selecting books by level and budget','Hướng dẫn chọn sách theo trình độ, ngân sách'),tr('Tagged visits, profile saves and orders','Truy cập có gắn nguồn, lưu hồ sơ và đơn')],[tr('Small paid test','Thử quảng cáo nhỏ'),tr('Compare two messages with a spending cap','So hai thông điệp, có trần chi tiêu'),tr('Acquisition cost per new completed buyer','Chi phí thu hút mỗi người mua mới hoàn tất')]],.7,1.8,[2.65,4.5,4.75],15,.88);
 band(s,tr('At an assumed 3% session-to-order rate, 4,980 orders require about 166,000 sessions/year.','Nếu giả định 3% phiên tạo đơn, 4.980 đơn cần khoảng 166.000 phiên truy cập/năm.'),.7,5.7,11.9);
 text(s,tr('Pilot budget proposal: 3m VND/month, already included in fixed costs. Track sessions, orders, AOV and 90-day repeat purchase.','Ngân sách pilot đề xuất: 3 triệu/tháng, đã nằm trong định phí. Đo phiên, đơn, AOV và mua lại sau 90 ngày.'),.7,6.61,11.9,.35,12,C.muted);
 note(s,tr('The 3% conversion rate is a planning assumption, with sessions as the denominator and completed non-refunded orders as the numerator. It is not the existing recommendation funnel rate and not a distinct-buyer conversion rate. Real attribution and session tracking must be added before using this in operation. CAC uses attributed marketing spend divided by new completed buyers. Repeat purchase needs a full 90-day cohort window.','Tỷ lệ 3% là giả định kế hoạch: mẫu số là phiên, tử số là đơn hoàn tất không hoàn tiền. Không đồng nhất với tỷ lệ phễu recommender hay tỷ lệ người mua duy nhất. Cần tracking phiên và nguồn trước vận hành. CAC = chi tiêu marketing quy thuộc / người mua mới hoàn tất. Mua lại cần cohort đủ 90 ngày.'),['Original supplied PDF, pages 10 and 13','Back-end/src/controllers/analyticsController.js','Appendix F: KPI definitions']);
 }
 // 13
 {
 const s=base(tr('Commerce rules are enforced by the API and database','Quy tắc giao dịch được thực thi ở API và database'),{section:tr('IMPLEMENTATION','HIỆN THỰC')});
 const tier=[['React 19',tr('Router, Redux, Ant Design, Axios','Router, Redux, Ant Design, Axios')],['Express 5',tr('Authentication and business services','Xác thực và service nghiệp vụ')],['MySQL 8.4',tr('Transactions, constraints and locks','Transaction, ràng buộc và khóa')]];
 tier.forEach(([h,b],i)=>{const x=.7+i*4.16;rect(s,x,1.8,3.6,1.52,i===1?C.pale:C.white,C.line);text(s,h,x+.22,2.02,3.15,.4,25,C.green,true);text(s,b,x+.22,2.6,3.15,.5,15,C.ink);if(i<2)line(s,x+3.66,2.55,x+4.04,2.55,C.gold,true);});
 const safeguards=[[tr('Price integrity','Toàn vẹn giá'),tr('Server recalculates prices, coupon and shipping','Server tính lại giá sách, coupon và giao hàng')],[tr('Stock and order correctness','Đúng kho và đơn'),tr('Transactions, row locks and idempotency fingerprints','Transaction, khóa dòng và fingerprint chống lặp')],[tr('Account protection','Bảo vệ tài khoản'),tr('bcrypt, typed JWT, role checks and single-use reset','bcrypt, JWT có loại, kiểm tra quyền, reset dùng một lần')]];
 safeguards.forEach(([h,b],i)=>{text(s,h,.75,3.85+i*.8,3.2,.65,18,C.green,true);text(s,b,4.2,3.88+i*.8,8.1,.5,17,C.ink);});
 text(s,tr('Docker Compose runs database, migration, seed, API and Nginx frontend. Browser access to MySQL is not exposed.','Docker Compose gồm database, migration, seed, API và frontend Nginx. Trình duyệt không kết nối trực tiếp MySQL.'),.75,6.52,11.8,.4,13,C.muted);
 note(s,tr('The team reuses an earlier bookstore and develops learning metadata, recommendation logic and transactional safeguards. Frameworks provide routing and UI primitives, while custom code supplies business rules. These are implemented mechanisms, not a general security certification. Real concurrent MySQL and deployment checks remain separate evidence.','Nhóm kế thừa nền nhà sách trước và bổ sung metadata, recommender, cơ chế giao dịch. Framework cung cấp routing, thành phần UI; nhóm viết quy tắc nghiệp vụ. Có triển khai cơ chế không đồng nghĩa được chứng nhận an toàn. Kiểm thử MySQL đồng thời và triển khai là bằng chứng riêng.'),['my-app/package.json','Back-end/package.json','compose.yaml','Back-end/src/services/checkoutService.js','Back-end/src/services/passwordResetService.js']);
 }
 // 14
 {
 const s=base(tr('Rules generate feasible sets and explain their limits','Quy tắc tạo tổ hợp khả thi và giải thích giới hạn'),{section:tr('ADVANCED FEATURE AND EVALUATION','TÍNH NĂNG NÂNG CAO VÀ ĐÁNH GIÁ')});
 const pipeline=[tr('Filter and score','Lọc và chấm điểm'),tr('Resolve prerequisites','Bổ sung tiên quyết'),tr('Select and validate','Chọn và kiểm tra')];
 pipeline.forEach((v,i)=>{text(s,`0${i+1}`,.7+i*4.1,1.9,.8,.5,30,C.gold,true);text(s,v,1.6+i*4.1,1.95,3.05,.7,20,C.green,true);});
 text(s,tr('Generate a set, show reasons, return COMPLETE / PARTIAL / NONE.\nEdits are rechecked and may be rejected as INVALID.','Sinh tổ hợp, hiển thị lý do, trả COMPLETE / PARTIAL / NONE.\nThay đổi được kiểm tra lại và có thể bị từ chối INVALID.'),.75,3.05,11.8,1.0,22,C.ink);
 text(s,tr('Scope: GENERAL and IELTS, A1–C1, seven skill tags, 32 sourced editions. TOEIC is inactive.','Phạm vi: GENERAL và IELTS, A1–C1, bảy nhãn kỹ năng, 32 edition có nguồn. TOEIC chưa hoạt động.'),.75,4.1,11.8,.35,13,C.muted);
 stat(s,'20',tr('Synthetic profile cases','Tình huống hồ sơ tổng hợp'),.75,4.6,3.4);
 stat(s,'184.04 ms',tr('Historical mean across 20 cases','Trung bình lịch sử trên 20 ca'),4.9,4.6,3.7);
 stat(s,'678.33 ms',tr('Historical maximum, P17','Lớn nhất lịch sử, P17'),9.1,4.6,3.5);
 text(s,tr('Technical feasibility evidence. No measured improvement in learning outcomes or purchase conversion is claimed.','Bằng chứng khả thi kỹ thuật. Chưa đo cải thiện kết quả học tập hoặc chuyển đổi mua hàng.'),.75,6.62,11.8,.4,13,C.gold,true);
 note(s,tr('The engine is deterministic and rule-based. At most 15 candidate books it enumerates subsets; above that it uses a greedy procedure plus 1-for-1 local improvement without a global optimum guarantee. Benchmarks are historical from the CSV, not a production SLA. P03 rejects invalid budget, P09 covers a cycle fixture and P10 returns no feasible result. A refused result can be correct behavior.','Bộ máy tất định theo quy tắc. Không quá 15 ứng viên thì duyệt tổ hợp, lớn hơn dùng tham lam và cải thiện cục bộ đổi một sách, không bảo đảm tối ưu toàn cục. Benchmark từ CSV lịch sử, không phải SLA production. P03 từ chối budget sai, P09 là fixture chu trình, P10 không có tổ hợp khả thi. Từ chối đúng cũng là kết quả tốt.'),['Back-end/src/services/recommendation/selectBundle.js','Back-end/src/services/recommendation/prerequisites.js','docs/metrics/recommendation-results.csv']);
 }
 // 15
 {
 const s=base(tr('A controlled pilot is the next evidence milestone','Pilot có kiểm soát là mốc kiểm chứng tiếp theo'),{section:tr('STATUS AND DELIVERY PLAN','TRẠNG THÁI VÀ KẾ HOẠCH')});
 const phases=[
 [tr('Implemented','Đã triển khai'),tr('Catalog, cart, quote, orders, profiles and recommendations','Catalog, giỏ, báo giá, đơn, hồ sơ và gợi ý')],
 [tr('Verify before launch','Kiểm tra trước ra mắt'),tr('Clean Docker install, real MySQL concurrency, SMTP and mobile flows','Cài Docker sạch, MySQL đồng thời, SMTP và luồng mobile')],
 [tr('Pilot with 30–50 learners','Pilot với 30–50 người học'),tr('Compare browsing vs guided selection and collect consented feedback','So tự duyệt với dùng gợi ý, thu phản hồi có đồng ý')]
 ];
 phases.forEach(([h,b],i)=>{const x=.7+i*4.1;text(s,`0${i+1}`,x,1.85,1,.7,40,C.gold,true);text(s,h,x,2.9,3.7,.9,23,C.green,true);text(s,b,x,4.0,3.65,1.15,18,C.ink);});
 band(s,tr('Prepare stable hosting, backups, supplier quotations, seller disclosures and customer policies before paid operation.','Chuẩn bị hosting ổn định, backup, báo giá nhập, thông tin người bán và chính sách trước bán thật.'),.7,5.9,11.9);
 note(s,tr('The original PDF records a temporary Cloudflare demo. Current availability has not been verified, so no live URL or healthy status is presented as current evidence. In this authoring session Docker was stopped. Proposed pilot work includes task completion, selection time, usefulness of explanations, book-budget acceptance and willingness to purchase. Legal and privacy readiness require qualified review before commercial launch.','PDF gốc ghi nhận demo Cloudflare tạm. Chưa xác minh khả dụng hiện tại nên không coi URL/trạng thái healthy là bằng chứng mới. Khi dựng slide Docker đang dừng. Pilot đề xuất đo hoàn tất tác vụ, thời gian chọn, mức hữu ích của giải thích, chấp nhận ngân sách và ý định mua. Trước kinh doanh cần rà soát pháp lý và dữ liệu cá nhân phù hợp.'),['docs/qa/deployed-demo.md','docs/PR11-FIX-HANDOFF.md','docs/research/questionnaire.md','Original supplied PDF, pages 20–21']);
 }
 // 16
 {
 const s=base(tr('The prototype provides a basis for validation','Prototype là nền tảng để tiếp tục kiểm chứng'),{dark:true});
 text(s,tr('Explainable selection\nconnected to commerce','Gợi ý có giải thích\nkết nối với mua sách'),.75,1.85,11.8,1.5,40,C.paper,true,{fontFace:'Cambria'});
 text(s,tr('Built: a storefront, transactional services and a rule-based recommender.\nNext: verify real purchase flows, suppliers and learner demand.','Đã xây dựng: cửa hàng, service giao dịch và recommender theo quy tắc.\nTiếp theo: kiểm chứng luồng mua thật, nguồn hàng và nhu cầu người học.'),.8,3.9,11.7,1.15,22,'DCE6DA');
 text(s,tr('Thank you · Questions and discussion','Cảm ơn · Hỏi đáp và trao đổi'),.8,5.65,11.5,.6,27,C.paper,true);
 text(s,'github.com/giabao182/StudyShelf-English',.8,6.4,11.5,.35,16,'DCE6DA');
 note(s,tr('Close by separating implemented software from unvalidated business results. Invite questions using appendices on the five UI screens, financial assumptions, rules, historical test scope, KPIs and reproducible installation.','Kết thúc bằng cách phân biệt sản phẩm đã viết với kết quả kinh doanh chưa kiểm chứng. Dùng phụ lục để trả lời về năm màn hình, mô hình tài chính, quy tắc gợi ý, phạm vi test, KPI và cài đặt.'),['README.md']);
 }
 // 17 appendix A
 {
 const s=base(tr('A. Product detail and cart complete the five-screen flow','A. Chi tiết sách và giỏ hoàn thiện luồng năm màn hình'),{appendix:true});
 pic(s,'details',.7,1.65,5.8,4.25);pic(s,'cart',6.85,1.65,5.8,4.25);
 text(s,tr('Edition, ISBN, metadata, price and available quantity','Edition, ISBN, metadata, giá và số lượng khả dụng'),.7,6.12,5.8,.5,16,C.green,true);
 text(s,tr('Quantity edits and subtotal. Shipping confirmed at checkout.','Sửa số lượng, xem tạm tính. Phí ship xác nhận ở checkout.'),6.85,6.12,5.8,.6,16,C.green,true);
 uiCaption(s,.7,6.82,12);
 note(s,tr('Together with the homepage, listing and checkout on main slides, these show all five required screens using the current React source. A cart is not a stock reservation. Final pricing and stock are revalidated when the order is committed.','Cùng trang chủ, danh sách và checkout ở phần chính, đây là đủ năm màn hình theo yêu cầu. Giỏ hàng không giữ chỗ tồn kho. Giá và tồn kho được xác thực lại khi tạo đơn.'),['my-app/src/hooks/components/ProductDetailComponent/ProductDetailComponent.jsx','my-app/src/pages/CartPage/CartPage.jsx']);
 }
 // 18 appendix B
 {
 const s=base(tr('B. The monthly model makes the assumptions explicit','B. Mô hình tháng công khai các giả định'),{appendix:true});
 const rows=[[tr('Month','Tháng'),tr('Orders','Đơn'),tr('Revenue, m VND','Doanh thu, triệu'),tr('Profit, m VND','Lợi nhuận, triệu')],...orders.map((n,i)=>[i+1,n,(n*.35).toFixed(2),profits[i].toFixed(2)]),[tr('Year','Năm'),4980,'1,743.00','255.30']];
 table(s,rows,.7,1.7,[1.0,1.05,2.15,2.1],12.5,.33);
 text(s,tr('Formula per month','Công thức mỗi tháng'),7.65,1.8,4.6,.4,21,C.green,true);
 text(s,tr('Revenue = orders × 350,000\nProfit = orders × 85,000 − 14,000,000','Doanh thu = số đơn × 350.000\nLợi nhuận = số đơn × 85.000 − 14.000.000'),7.65,2.5,4.75,1.25,18,C.ink);
 table(s,[[tr('Scenario','Kịch bản'),tr('Orders','Đơn'),tr('Profit, m','Lãi, triệu')],[tr('Downside: 30% volume','Bất lợi: 30% sản lượng'),1494,'−41.01'],[tr('Base: 100% volume','Cơ sở: 100% sản lượng'),4980,'255.30'],[tr('Upside: 120% volume','Thuận lợi: 120% sản lượng'),5976,'339.96']],7.65,4.1,[2.45,1.0,1.45],12,.56);
 text(s,tr('Volume-only scenarios. Same price, costs and capacity assumed. Not demand estimates.','Chỉ thay sản lượng, giữ nguyên giá/chi phí/năng lực. Chưa phải dự báo nhu cầu.'),.7,6.74,12,.3,11,C.muted);
 note(s,tr('The downside deliberately shows loss at low volume. Price and cost constancy and sufficient fulfillment capacity are explicit simplifications. The forecast needs supplier quotations and pilot demand data. Annual profit excludes initial investment, inventory cash, financing and tax.','Kịch bản bất lợi cho thấy có lỗ khi sản lượng thấp. Giữ giá/chi phí không đổi và năng lực giao hàng đủ là giả định đơn giản hóa. Cần báo giá nhà cung cấp và dữ liệu nhu cầu pilot. Lợi nhuận năm chưa gồm đầu tư ban đầu, tiền tồn kho, tài trợ và thuế.'),['Original supplied PDF, page 12','Computed arithmetic in build-decks.cjs']);
 }
 // 19 appendix C
 {
 const s=base(tr('C. Cost assumptions need supplier quotations','C. Giả định chi phí cần được xác minh bằng báo giá'),{appendix:true});
 table(s,[[tr('Fixed cost / month','Định phí / tháng'),'VND'],[tr('Cloud and backup','Cloud và backup'),'1,250,000'],[tr('Domain, email, administration','Tên miền, email, quản trị'),'250,000'],[tr('Handling workspace','Không gian xử lý đơn'),'4,000,000'],[tr('Operating staff','Nhân sự vận hành'),'4,500,000'],[tr('Tools and support','Công cụ và hỗ trợ'),'1,000,000'],[tr('Marketing','Marketing'),'3,000,000'],[tr('Total','Tổng'),'14,000,000']],.7,1.8,[4.25,1.45],14,.48);
 table(s,[[tr('Variable cost / order','Biến phí / đơn'),'VND'],[tr('Book procurement (68%)','Giá vốn sách (68%)'),'238,000'],[tr('Packaging','Đóng gói'),'8,000'],[tr('Payment/COD reserve','Dự phòng thanh toán/COD'),'5,250'],[tr('Delivery variance reserve','Dự phòng chênh lệch giao hàng'),'6,750'],[tr('Returns/damage reserve','Dự phòng hoàn/hỏng'),'7,000'],[tr('Total','Tổng'),'265,000']],6.9,1.8,[4.1,1.6],14,.48);
 band(s,tr('Startup cash = setup + inventory + operating deficit + COD settlement buffer','Vốn khởi đầu = đầu tư ban đầu + tồn kho + thâm hụt vận hành + đệm thu hộ COD'),.7,6.05,11.9);
 text(s,tr('All amounts are planning assumptions retained from the supplied PDF. Startup cash is not yet quantified.','Các khoản là giả định kế hoạch giữ từ PDF gốc. Chưa đủ dữ liệu để chốt vốn khởi đầu.'),.7,6.86,12,.25,10,C.muted);
 note(s,tr('Do not present 18.2 million of modeled operating deficit as the entire startup capital. Working capital includes inventory and the time to receive COD settlements. Procurement percentage is the most sensitive cost assumption. Fixed marketing is already included, while discounts are accounted for in net revenue.','Không coi thâm hụt vận hành 18,2 triệu là toàn bộ vốn cần. Vốn lưu động gồm tồn kho và thời gian chờ đối soát COD. Tỷ lệ giá vốn cần xác minh ưu tiên. Marketing cố định đã nằm trong mô hình, coupon được tính trong doanh thu thuần.'),['Original supplied PDF, page 8']);
 }
 // 20 appendix D
 {
 const s=base(tr('D. Rules and metadata determine the result','D. Quy tắc và metadata quyết định kết quả gợi ý'),{appendix:true});
 text(s,'Score = 100 × (0.35T + 0.25L + 0.20K + 0.10R + 0.10B)',.7,1.8,11.9,.6,24,C.green,true);
 text(s,tr('T: target · L: level · K: skills · R: stage · B: budget fit','T: mục tiêu · L: trình độ · K: kỹ năng · R: giai đoạn · B: phù hợp ngân sách'),.7,2.55,11.9,.5,16,C.muted);
 table(s,[[tr('Hard checks','Ràng buộc cứng'),tr('Selection order','Thứ tự ưu tiên')],[tr('Active, in-stock and valid metadata','Đang bán, còn hàng, metadata hợp lệ'),tr('1. Higher requested-skill coverage','1. Phủ nhiều kỹ năng yêu cầu hơn')],[tr('Book subtotal ≤ book budget','Tổng tiền sách ≤ ngân sách sách'),tr('2. Fewer books','2. Ít sách hơn')],[tr('Total study minutes ≤ available minutes','Tổng phút học ≤ quỹ phút khả dụng'),tr('3. Higher mean score','3. Điểm trung bình cao hơn')],[tr('At most six books, valid prerequisite graph','Tối đa sáu sách, đồ thị tiên quyết hợp lệ'),tr('4. Lower price, deterministic ID tie-break','4. Giá thấp hơn, phá hòa ID tất định')]],.7,3.35,[6.05,5.85],14.5,.5);
 band(s,tr('Weights and study durations are editorial choices. They require learner validation.','Trọng số và thời lượng là lựa chọn biên tập. Cần kiểm chứng với người học.'),.7,6.15,11.9);
 note(s,tr('The lexicographic objective prefers coverage, then fewer books before score. This explains why many synthetic cases return a single book. Prerequisite closure uses iterative DFS and ordering uses a Kahn-style topological procedure with stable tie-breaking. At most 15 candidates uses exhaustive subset enumeration up to six books; larger catalogs use greedy plus 1-opt. These mechanisms are not a certification of pedagogical effectiveness.','Mục tiêu ưu tiên độ phủ rồi số sách ít trước điểm số, giải thích vì sao nhiều fixture chỉ trả một sách. Đóng tiên quyết dùng DFS lặp, sắp thứ tự theo Kahn với phá hòa ổn định. Tối đa 15 ứng viên duyệt tổ hợp đến sáu sách, nhiều hơn dùng tham lam và 1-opt. Không đồng nghĩa đã chứng minh hiệu quả sư phạm.'),['Back-end/src/config/recommendationRules.js','Back-end/src/services/recommendation/prerequisites.js','Back-end/src/services/recommendation/selectBundle.js','docs/data/sources.md']);
 }
 // 21 appendix E
 {
 const s=base(tr('E. Validation evidence has distinct scopes','E. Mỗi bằng chứng kiểm thử có phạm vi riêng'),{appendix:true});
 table(s,[[tr('Evidence','Bằng chứng'),tr('Recorded result','Kết quả ghi nhận'),tr('Boundary','Giới hạn')],[tr('Backend handoff, 10 Nov','Bàn giao backend, 10/11'),'171 pass',tr('Fixture/preload scope, not live MySQL/SMTP','Phạm vi fixture/preload, không phải MySQL/SMTP thật')],[tr('Frontend handoff, 10 Nov','Bàn giao frontend, 10/11'),'109 tests / 15 suites',tr('Historical, not rerun on the delivery revision','Lịch sử, chưa chạy lại trên revision bàn giao')],[tr('Recommendation benchmark','Benchmark recommender'),'20 cases, mean 184.04 ms',tr('Synthetic catalog and profile fixtures','Catalog/hồ sơ tổng hợp')],[tr('Worked example, 13 Nov','Ví dụ tính toán, 13/11'),tr('350,000 VND, 2 books, 85 h','350.000đ, 2 sách, 85 giờ'),tr('Actual algorithm execution on CSV demo inputs','Chạy thuật toán thật trên đầu vào CSV demo')],[tr('UI captures','Ảnh giao diện'),tr('Current React components','Component React hiện tại'),tr('Intercepted fixture API, no live database','API fixture, không dùng database thật')]],.7,1.8,[2.7,3.0,6.2],14,.73);
 text(s,tr('Rerun tests on the exact delivery revision, then verify real MySQL and SMTP integration separately.','Cần chạy lại test trên đúng revision bàn giao, rồi xác minh MySQL và SMTP thật riêng.'),.7,6.46,11.9,.6,15,C.gold,true);
 note(s,tr('The handoff says backend tests used an external preload blocking live MySQL/SMTP and omitted one listener-opening app test. It reports production build and seed generator checks passing. Counts describe that historical environment only. Do not use these counts as proof of all current code or deployed behavior. Before release rerun tests on the exact submitted revision and perform dedicated MySQL integration and SMTP testing.','Bàn giao nói backend dùng preload chặn MySQL/SMTP thật, bỏ một app test mở listener. Build production và generator seed ghi nhận pass. Số test chỉ mô tả môi trường lịch sử. Cần chạy lại trên đúng revision nộp, kiểm tra MySQL integration và SMTP riêng trước phát hành.'),['docs/PR11-FIX-HANDOFF.md','docs/metrics/recommendation-results.csv']);
 }
 // 22 appendix F
 {
 const s=base(tr('F. KPI definitions must match the data collected','F. Định nghĩa KPI phải khớp dữ liệu thu thập'),{appendix:true});
 table(s,[[tr('KPI','KPI'),tr('Definition','Định nghĩa'),tr('Implementation boundary','Giới hạn hiện tại')],[tr('Order conversion','Chuyển đổi đơn'),tr('Completed non-refunded orders / eligible sessions','Đơn hoàn tất không hoàn tiền / phiên đủ điều kiện'),tr('Session attribution needs instrumentation','Cần bổ sung tracking phiên và nguồn')],[tr('Net book AOV','AOV sách thuần'),tr('Book revenue after coupon / completed orders','Tiền sách sau coupon / đơn hoàn tất'),tr('Exclude shipping and canceled/pending orders','Loại ship và đơn hủy/chưa hoàn tất')],[tr('CAC','CAC'),tr('Attributed marketing spend / first-time completed buyers','Chi marketing quy thuộc / người mua mới hoàn tất'),tr('Requires spend and first-purchase attribution','Cần chi tiêu và quy thuộc đơn đầu')],[tr('90-day repeat purchase','Mua lại 90 ngày'),tr('Repeat buyers / first buyers with full 90-day observation','Người mua lại / người mua đầu có đủ 90 ngày quan sát'),tr('Needs cohort tracking','Cần theo dõi cohort')],[tr('Recommendation funnel','Phễu gợi ý'),tr('Saved profile, generated session, accepted bundle, orders','Lưu hồ sơ, sinh gợi ý, chấp nhận combo, đơn'),tr('Current attribution includes non-canceled orders','Quy thuộc hiện tính cả đơn chưa hủy')]],.7,1.8,[2.2,5.2,4.5],14,.78);
 text(s,tr('Proposed pilot metrics. Do not label every KPI as already available on the dashboard.','Bộ đo pilot đề xuất. Không coi toàn bộ KPI là chức năng dashboard đã có.'),.7,6.61,12,.4,15,C.gold,true);
 note(s,tr('The analytics controller currently sums non-canceled orders for several sales/funnel metrics. These are not equivalent to completed, paid, non-refunded net revenue. Keep actual implemented metrics separate from the target measurement design until data definitions and tracking are aligned.','Controller analytics hiện cộng đơn chưa hủy ở một số chỉ số bán hàng/phễu. Chưa tương đương doanh thu thuần đã hoàn tất, thanh toán và không hoàn tiền. Tách metric có sẵn khỏi thiết kế đo mục tiêu cho tới khi đồng bộ định nghĩa và tracking.'),['Back-end/src/controllers/analyticsController.js','my-app/src/Services/AnalyticsService.js']);
 }
 // 23 appendix G
 {
 const s=base(tr('G. Reproducible delivery and team ownership','G. Bàn giao có thể tái lập và trách nhiệm nhóm'),{appendix:true});
 text(s,tr('Local installation','Cài đặt local'),.7,1.75,5.6,.4,23,C.green,true);
 text(s,tr('1. Clone the repository and record its revision\n2. Copy Back-end/.env.docker.example to .env\n3. Set a unique JWT_SECRET of at least 32 characters\n4. Run the full app profile\n5. Verify health, login and the purchase flow','1. Clone repo và ghi revision sử dụng\n2. Sao chép Back-end/.env.docker.example thành .env\n3. Đặt JWT_SECRET riêng, tối thiểu 32 ký tự\n4. Chạy profile app đầy đủ\n5. Kiểm tra health, đăng nhập và luồng mua'),.7,2.45,5.7,2.45,17,C.ink);
 rect(s,.7,5.3,5.7,.85,C.green);text(s,'docker compose --profile app up --build -d --wait',.9,5.57,5.3,.35,12,C.paper,false,{fontFace:'Courier New'});
 text(s,tr('Ownership in the team plan','Phụ trách theo kế hoạch nhóm'),7.05,1.75,5.45,.4,23,C.green,true);
 table(s,[[tr('Member','Thành viên'),tr('Primary scope','Phạm vi chính')],['Bảo',tr('Storefront, catalog and shared UI','Storefront, catalog và UI chung')],['Khôi',tr('Commerce, contracts and deployment','Giao dịch, hợp đồng API và triển khai')],['Phong',tr('Session UI, profiles and recommendations','Phiên FE, hồ sơ và gợi ý')]],7.05,2.5,[1.1,4.45],14,.73);
 text(s,tr('Task ownership is not a measured contribution score.\nOpen http://localhost:3000 after health checks pass.','Phân công không phải điểm đo đóng góp.\nMở http://localhost:3000 sau khi health check đạt.'),7.05,5.75,5.4,.8,15,C.muted);
 note(s,tr('Use docs/deployment/install.md as the installation source rather than a missing INSTALLATION-INSTRUCTIONS.md file. The current local checkout is 627125c; no claim is made about an unavailable historical 49b91cf commit. Database initialization is for a dedicated demo environment. No migrations, seed or account modifications were run while producing these slides.','Dùng docs/deployment/install.md làm nguồn cài đặt, thay tên file INSTALLATION-INSTRUCTIONS.md không có trong checkout. Revision local là 627125c, không khẳng định commit lịch sử 49b91cf. Database dùng riêng cho demo. Phiên dựng deck không chạy migration, seed hoặc sửa tài khoản.'),['docs/deployment/install.md','compose.yaml','docs/TEAM-PLAN.md']);
 }
 // 24 appendix H
 {
 const s=base(tr('H. SWOT identifies the decisions before launch','H. SWOT xác định các quyết định trước ra mắt'),{appendix:true});
 const swot=[
 [tr('Strengths','Điểm mạnh'),tr('Explainable rules, explicit constraints and an integrated purchase flow.','Quy tắc có giải thích, ràng buộc rõ và luồng mua tích hợp.')],
 [tr('Weaknesses','Điểm yếu'),tr('Small editorial catalog. Demo payment and delivery. Demand unvalidated.','Catalog biên tập còn nhỏ. Thanh toán/giao hàng demo. Chưa kiểm chứng nhu cầu.')],
 [tr('Opportunities to test','Cơ hội cần thử nghiệm'),tr('Help university learners compare materials and assemble a suitable set.','Hỗ trợ sinh viên so sánh tài liệu và ghép bộ sách phù hợp.')],
 [tr('Threats','Thách thức'),tr('Retail price competition, supplier changes, metadata errors and returns.','Cạnh tranh giá bán lẻ, nguồn hàng thay đổi, sai metadata và hoàn trả.')]
 ];
 swot.forEach(([h,b],i)=>{const x=.7+(i%2)*6.15,y=1.75+Math.floor(i/2)*1.8;rect(s,x,y,5.75,1.5,i===0?C.pale:C.white,C.line);text(s,h,x+.2,y+.18,5.35,.4,21,C.green,true);text(s,b,x+.2,y+.78,5.35,.6,16,C.ink);});
 band(s,tr('Next decisions: validate demand, confirm supplier terms and verify operational readiness.','Quyết định tiếp theo: kiểm chứng nhu cầu, chốt điều kiện nhập và xác minh sẵn sàng vận hành.'),.7,5.8,11.9);
 text(s,tr('Detailed source paths and links are in the speaker notes throughout the deck.','Nguồn chi tiết và liên kết nằm trong ghi chú thuyết trình của từng slide.'),.7,6.68,12,.3,11,C.muted);
 note(s,tr('Source links and paths are in the notes on the relevant slides. The original 25-page PDF supplies the financial baseline; the source checkout supplies implementation details. The old 16-slide Markdown was not copied because several claims and technologies were outdated. No legal certification, research-proven pedagogy, signed partnership, live payment or current public-demo verification is claimed. Skill source: anthropics/skills at 2c5958ecac7cee2b583967a2c4981d0f4a75c579, skills/pptx/SKILL.md, Apache-2.0.','Nguồn cụ thể nằm trong ghi chú từng slide. PDF 25 trang cung cấp mô hình tài chính cơ sở; checkout cung cấp hiện thực. Không sao chép bản Markdown 16 slide cũ có nhiều thông tin lỗi thời. Chưa khẳng định chứng nhận pháp lý, hiệu quả sư phạm, đối tác ký kết, thanh toán thật hoặc demo public hiện đang hoạt động. Skill từ anthropics/skills revision 2c5958ecac7cee2b583967a2c4981d0f4a75c579, giấy phép Apache-2.0.'),['https://github.com/anthropics/skills/tree/2c5958ecac7cee2b583967a2c4981d0f4a75c579/skills/pptx','docs/data/sources.md','docs/research/questionnaire.md']);
 }
 const file=path.join(OUT,`StudyShelf-English-${lang}${process.env.DECK_SUFFIX||''}.pptx`);
 await p.writeFile({fileName:file});
 fs.writeFileSync(path.join(ROOT,`tmp/deck-build/content-${lang}.json`),JSON.stringify(slideTexts,null,2));
 manifest.decks.push({lang,slides:count,file});
 console.log(`${lang}: ${count} slides -> ${file}`);
}
(async()=>{await build('EN');if(!process.env.DECK_ONLY_EN)await build('VI');if(!process.env.DECK_SUFFIX)fs.writeFileSync(path.join(OUT,'provenance.json'),JSON.stringify(manifest,null,2));})();
