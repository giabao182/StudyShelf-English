/* Faithful Vietnamese translation of the supplied 25-page English PDF.
   This preserves its claims and numbers, separate from the revised 24-slide deck.
   Dependency path can be overridden with PPTXGENJS_PATH. */
const fs=require('fs'),path=require('path');
const P=require(process.env.PPTXGENJS_PATH||'D:/StudyShelf-English-cleanup-20261113/temporary/deck-build/node_modules/pptxgenjs');
const p=new P();p.layout='LAYOUT_WIDE';p.lang='vi-VN';p.author='Group Hello World';p.title='StudyShelf English – Bản dịch tiếng Việt của bản gốc';p.subject='Bản dịch 25 trang PDF gốc';p.theme={headFontFace:'Arial',bodyFontFace:'Arial',lang:'vi-VN'};
const OUT=path.join(__dirname,'output'),WORK=path.join(process.env.TEMP,'StudyShelf-original-vi-20261113'),SOURCE=path.join(__dirname,'assets','original');
const originals=JSON.parse(fs.readFileSync(path.join(SOURCE,'original-text.json'),'utf8'));
const C={green:'183C31',paper:'FAF8F2',gold:'93612C',ink:'243B32',muted:'5E6D65',pale:'E5EEE7',line:'D4D3C7',white:'FFFFFF'};
let n=0;const records=[];
function t(s,v,x,y,w,h,size=17,color=C.ink,bold=false,extra={}){s.addText(v,{x,y,w,h,fontFace:'Arial',fontSize:size,color,bold,margin:0,valign:'top',...extra});records.push({page:n,text:v});}
function box(s,x,y,w,h,fill=C.white,line=C.line){s.addShape(p.ShapeType.roundRect,{x,y,w,h,rectRadius:.08,radius:.08,fill:{color:fill},line:{color:line,width:.8}});}
function rect(s,x,y,w,h,fill){s.addShape(p.ShapeType.rect,{x,y,w,h,fill:{color:fill},line:{color:fill,width:0}});}
function line(s,x,y,w,h,color=C.line,arrow=false){s.addShape(p.ShapeType.line,{x,y,w,h,line:{color,width:1,...(arrow?{endArrowType:'triangle'}:{})}});}
function page(title){const s=p.addSlide();n++;s.background={color:C.paper};rect(s,0,0,13.333,1.12,C.green);rect(s,0,1.12,13.333,.08,C.gold);t(s,title,.65,.32,12.05,.69,title.length>70?25:28,C.white,true);t(s,String(n),12.15,7.08,.5,.25,10,C.muted,false,{align:'right'});s.addNotes(`Bản dịch tiếng Việt theo trang ${n} của PDF gốc do người dùng cung cấp. Giữ nguyên nội dung, số liệu và các tuyên bố của bản gốc; không phải bản cập nhật hoặc tái xác minh.\n\nNguyên văn phần chữ có thể trích xuất từ trang gốc:\n${originals[n-1].text}`);return s;}
function card(s,title,body,x,y,w,h,{font=16,heading=20,fill=C.white}={}){box(s,x,y,w,h,fill);const compact=h<2;rect(s,x+.2,y+(compact?.15:.25),.11,compact?.32:.43,C.gold);t(s,title,x+.44,y+(compact?.15:.25),w-.65,compact?.42:.7,heading,C.green,true);t(s,body,x+.27,y+(compact?.64:1.0),w-.55,h-(compact?.71:1.12),font);}
function stat(s,value,caption,x,y,w,h=1.55,fill=C.green,size=31){box(s,x,y,w,h,fill,fill);const compact=h<1.3;t(s,value,x+.16,y+(compact?.14:.27),w-.32,compact?.42:.55,size,C.white,true,{align:'center'});t(s,caption,x+.18,y+(compact?.7:.96),w-.36,compact?.36:h-.99,compact?12:13,C.white,false,{align:'center'});}
function tab(s,rows,x,y,widths,{font=13,row=.47,pad=5}={}){s.addTable(rows.map((r,i)=>r.map(v=>({text:String(v),options:{fill:i===0?C.green:(i%2?C.white:C.pale),color:i===0?C.white:C.ink,bold:i===0,margin:pad}}))),{x,y,w:widths.reduce((a,b)=>a+b,0),h:rows.length*row,colW:widths,rowH:row,fontFace:'Arial',fontSize:font,margin:pad,border:{type:'solid',color:C.line,pt:.55},valign:'middle',autoPage:false});}
function footer(s,v,y=6.5,size=12){t(s,v,.68,y,11.98,Math.min(.9,7.08-y),size,C.gold,false,{italic:true});}
function wf(s,type,x,y,w,h){
 // Vietnamese reconstruction of the original annotated design wireframes.
 const sc=w/6,fsz=7.4*sc;
 rect(s,x,y,w,h,C.white);line(s,x,y+.45,w,0);t(s,'StudyShelf English',x+.16,y+.14,w*.3,.18,9*sc,C.green,true);box(s,x+w*.34,y+.1,w*.35,.22,C.white);t(s,'Tìm tên sách, tác giả hoặc ISBN',x+w*.35,y+.15,w*.32,.15,5.8*sc);t(s,'Sách | Hồ sơ | Giỏ | Tài khoản',x+w*.71,y+.16,w*.27,.2,5.4*sc);
 const sx=x+.15,sy=y+.62,ww=w-.3,hh=(h-1.0)/1.35;
 function label(v,a,b,c,d,font=fsz,bold=false){t(s,v,a,b,c,d,font,C.green,bold);}
 function cell(v,a,b,c,d){box(s,a,b,c,d,C.white);label(v,a+.08,b+.1,c-.16,d-.13);}
 const titles={home:'Trang chủ',catalog:'Danh sách sản phẩm',detail:'Chi tiết sản phẩm',cart:'Giỏ hàng',checkout:'Thanh toán'};
 label(titles[type],sx,sy,ww,.27,10*sc,true);
 if(type==='home'){
  cell('Tìm sách tiếng Anh theo mục tiêu học tập\nDuyệt catalog hoặc tạo combo riêng',sx,sy+.38,ww*.62,hh*.38);
  cell('General English / IELTS\nTrình độ, kỹ năng, ngân sách và thời gian',sx+ww*.65,sy+.38,ww*.35,hh*.38);
  label('Khám phá sách hiện có',sx,sy+hh*.57,ww,.25,8*sc,true);
  for(let i=0;i<4;i++)cell('Bìa sách\nTên và tác giả\nGiá / Xem chi tiết',sx+i*ww*.255,sy+hh*.7,ww*.235,hh*.38);
 }else if(type==='catalog'){
  cell('Lọc sách\n\nMục tiêu\nTrình độ\nKỹ năng\nNgôn ngữ\nKhoảng giá\nCòn hàng',sx,sy+.4,ww*.24,hh*.9);
  cell('Kết quả tìm kiếm | Giá / Mới nhất | Xóa lọc',sx+ww*.27,sy+.4,ww*.73,.35);
  for(let i=0;i<4;i++)cell('Bìa / tên / tác giả\nGiá / tồn kho\nXem chi tiết',sx+ww*.27+(i%2)*ww*.375,sy+.9+Math.floor(i/2)*hh*.35,ww*.35,hh*.31);
  label('Trước   1   2   3   Tiếp',sx+ww*.45,sy+hh*1.24,ww*.5,.2,6.5*sc);
 }else if(type==='detail'){
  cell('Bìa sách\n\nEdition / ISBN',sx,sy+.4,ww*.34,hh*.94);
  cell('Tên sách và tác giả\nNhà xuất bản / edition / ISBN\nMục tiêu, trình độ, kỹ năng và ngôn ngữ\nMô tả và tình trạng còn hàng',sx+ww*.37,sy+.4,ww*.63,hh*.45);
  cell('Giá hiện tại\nSố lượng [ − ] 1 [ + ]\nThêm vào giỏ / Thêm yêu thích\nĐánh giá của khách hàng',sx+ww*.37,sy+.55+hh*.45,ww*.63,hh*.43);
 }else if(type==='cart'){
  cell('Giỏ hàng\n\nSách | Đơn giá | Số lượng | Thành tiền\n\nĐổi số lượng / Xóa sản phẩm\n\nTiếp tục mua sách',sx,sy+.4,ww*.67,hh*.86);
  cell('Tóm tắt đơn\nTạm tính tiền sách\nPhí giao hàng ở checkout\nTiến hành thanh toán',sx+ww*.7,sy+.4,ww*.3,hh*.56);
  cell('Giỏ trống và lỗi yêu cầu đều có thông báo rõ ràng.',sx,sy+hh*1.15,ww,.3);
 }else{
  cell('1. Người nhận\nHọ tên, số điện thoại và địa chỉ giao hàng',sx,sy+.4,ww*.6,hh*.26);
  cell('2. Giao hàng\nTiêu chuẩn 30.000đ / Nhanh 50.000đ',sx,sy+.55+hh*.26,ww*.6,hh*.26);
  cell('3. Coupon và thanh toán\nCOD hoặc thanh toán mô phỏng\nXem báo giá rồi đặt hàng',sx,sy+.7+hh*.52,ww*.6,hh*.3);
  cell('Báo giá đã được server xác thực\n\nSách và số lượng\nTạm tính tiền sách\nGiảm giá coupon\nPhí giao hàng\nTổng thanh toán',sx+ww*.64,sy+.4,ww*.36,hh*.9);
 }
 rect(s,x,y+h-.22,w,.22,C.green);t(s,'WIREFRAME THIẾT KẾ — bản chú thích, không phải ảnh ứng dụng đang chạy',x+.12,y+h-.17,w-.24,.15,5.5*sc,C.white);
}

// 1. Cover
{
 const s=p.addSlide();n++;s.background={color:C.green};
 t(s,'ĐẠI HỌC QUỐC GIA TP. HỒ CHÍ MINH – TRƯỜNG ĐẠI HỌC BÁCH KHOA',.95,.77,11.6,.4,15,'E7D8B9',true);
 const logo=fs.readdirSync(SOURCE).find(v=>/^logo\./.test(v));if(logo)s.addImage({path:path.join(SOURCE,logo),x:.95,y:1.85,w:2.2,h:2.24,rounding:true});
 t(s,'StudyShelf English',3.55,2.03,9.1,.85,46,C.white,true,{fontFace:'Georgia'});
 t(s,'Cửa hàng sách học tiếng Anh trực tuyến, giúp người học\nchọn bộ sách phù hợp với mục tiêu, ngân sách và thời gian học',3.55,3.2,9.05,1.13,23,C.paper);
 t(s,'Thương mại điện tử (CO3027) – Học kỳ 261 – CC01 – Nhóm Hello World',.96,5.57,11.5,.4,17,C.white,true);
 t(s,'Giảng viên: Nguyễn Thị Ái Thảo',.96,6.02,11.5,.32,16,C.white);
 t(s,'Đồng Gia Bảo (2352087) · Tán Khánh Phong (2352911) · Nguyễn Minh Khôi (2352619)',.96,6.42,11.5,.4,15,C.white);
 rect(s,0,6.95,13.333,.55,C.gold);t(s,'TP. Hồ Chí Minh, tháng 11 năm 2026',.95,7.1,11,.25,13,C.white);
 s.addNotes('Bản dịch trang bìa của PDF gốc 25 trang. Giữ nguyên tên đề tài, nhóm, giảng viên và thành viên.');
}
// 2
{
 const s=page('Nội dung trình bày');const heads=['Giới thiệu và lập kế hoạch dự án','Kế hoạch phát triển kinh doanh','Thiết kế hệ thống (UI/UX)','Hiện thực hệ thống','Tính năng nâng cao: chọn sách cá nhân hóa','Kết luận và bước tiếp theo'];
 heads.forEach((v,i)=>{const x=.8+(i%2)*6,y=1.75+Math.floor(i/2)*1.55;box(s,x,y,5.6,1.22);s.addShape(p.ShapeType.ellipse,{x:x+.25,y:y+.22,w:.75,h:.75,fill:{color:i%2?C.gold:C.green},line:{color:i%2?C.gold:C.green}});t(s,String(i+1),x+.25,y+.42,.75,.42,23,C.white,true,{align:'center'});t(s,v,x+1.25,y+.34,4.05,.7,21,C.green,true);});
}
// 3
{
 const s=page('1.1 Vấn đề và ý tưởng kinh doanh');
 card(s,'Vấn đề','Có nhiều sách tiếng Anh trên mạng, nhưng chọn một bộ phù hợp đòi hỏi công sức.\n\nCác sách có thể trùng nội dung, yêu cầu kiến thức người học còn thiếu hoặc cần nhiều thời gian hơn quỹ thời gian hiện có.',.65,1.6,6.0,2.9,{font:18});
 card(s,'Ý tưởng','B2C: trực tiếp mua và bán sách bản in, không có người bán độc lập.\n\nĐề xuất sách, giải thích độ phù hợp và hiển thị thứ tự học trước khi thanh toán.',6.9,1.6,5.8,2.9,{font:18});
 card(s,'Điểm khác biệt','Chọn sách theo ràng buộc ngân sách, thời gian học và kỹ năng, kết nối trực tiếp với checkout.\nDịch vụ tất định dựa trên quy tắc, không phải mô hình AI được huấn luyện.',.65,4.8,12.05,1.85,{font:17});
}
// 4
{
 const s=page('Khách hàng mục tiêu và phạm vi');
 [['A1–C1','Trình độ được hỗ trợ'],['7','Nhãn kỹ năng'],['32','Edition có nguồn trong dữ liệu seed'],['2','Mục tiêu: General English, IELTS']].forEach(([a,b],i)=>stat(s,a,b,.65+i*3.08,1.55,2.85,1.6,i%2?C.gold:C.green));
 card(s,'Khách hàng','Sinh viên đại học và người mới đi làm tại Việt Nam.\n\nĐang học General English hoặc IELTS.\n\nNgân sách hữu hạn, chưa biết nên chọn tài liệu nào.',.65,3.5,6.0,3.2,{font:17});
 card(s,'Phạm vi','Sách tiếng Anh hoặc Anh–Việt.\n\nTOEIC chưa hoạt động.\n\nKhông có bài học trực tuyến hoặc tải giáo trình trái phép.',6.9,3.5,5.8,3.2,{font:17});
}
// 5
{
 const s=page('Phân tích đối thủ và SWOT');
 [['Điểm mạnh','Tích hợp catalog, gợi ý có giải thích và checkout.'],['Điểm yếu','Catalog nhỏ; chưa tích hợp thanh toán hoặc đơn vị giao vận thật.'],['Cơ hội','Các nhóm tài liệu General English và IELTS đã được biết đến.'],['Thách thức','Nhà bán lẻ lâu năm, biến động giá, hoàn trả và sách giả.']].forEach(([h,b],i)=>card(s,h,b,.65+i*3.08,4.45,2.85,2.35,{font:16,heading:18,fill:i===0?C.pale:C.white}));
}
// 6
{
 const s=page('Mô hình kinh doanh Canvas');
 const cells=[['Đối tác chính','Nhà cung cấp và NXB được ủy quyền, giao vận, hosting và nhà cung cấp thanh toán tương lai; chưa khẳng định đã ký đối tác.'],['Hoạt động chính','Tìm nguồn sách, duy trì metadata; đề xuất, bán, xử lý đơn và hỗ trợ.'],['Nguồn lực chính','Sách tồn kho, metadata học tập, quy tắc gợi ý, phần mềm, database và đội ngũ.'],['Đề xuất giá trị','Sách theo mục tiêu, trình độ, kỹ năng; bộ sách trong ngân sách và quỹ thời gian; tiên quyết, thứ tự học, một checkout.'],['Quan hệ khách hàng','Tự quản lý hồ sơ, yêu thích, lịch sử đơn; dự kiến hỗ trợ và theo dõi tiếp khi khách đồng ý.'],['Phân khúc khách hàng','Sinh viên và người mới đi làm học General English hoặc IELTS với ngân sách hữu hạn.'],['Kênh','Website và giao hàng qua đối tác; SEO, cộng đồng sinh viên, video ngắn, thử quảng cáo.'],['Dòng doanh thu','Bán sách trực tiếp; phí ship thu hộ/chi hộ; không có thuê bao hoặc hoa hồng.'],['Cơ cấu chi phí','Biến phí: nhập sách, đóng gói, COD, hoàn trả. Định phí: nhân sự, mặt bằng, hạ tầng và marketing.']];
 cells.forEach(([h,b],i)=>card(s,h,b,.65+(i%3)*4.12,1.7+Math.floor(i/3)*1.68,3.87,1.5,{font:i===0?12:12.5,heading:16,fill:i===3?C.pale:C.white}));
}
// 7
{
 const s=page('2.1–2.2 Mô hình doanh thu và chiến lược định giá');
 card(s,'Mô hình doanh thu','Catalog web theo B2C: bán sách trực tiếp cho cá nhân.\nDoanh thu = giá niêm yết sau giảm giá, từ sách lẻ hoặc combo được gợi ý.\nGiá combo = tổng giá sách trừ coupon hợp lệ.\nGợi ý miễn phí; phí ship là khoản thu hộ/chi hộ.',.65,1.45,6.0,3.1,{font:16});
 card(s,'Chiến lược định giá','So sánh cùng tên sách, ISBN và edition giữa các nhà bán lẻ uy tín.\nKiểm tra lãi góp; nếu quá thấp, xem lại điều kiện nhập hoặc loại khỏi khuyến mãi.\nCoupon giới hạn cho đơn đầu, được tính trong doanh thu thuần và lãi góp.',6.9,1.45,5.8,3.1,{font:16});
 [['350.000đ','Doanh thu sách thuần mỗi đơn, chưa gồm ship'],['30.000đ','Giao tiêu chuẩn, 3–5 ngày làm việc'],['50.000đ','Giao nhanh, 1–2 ngày làm việc']].forEach(([a,b],i)=>stat(s,a,b,.65+i*4.12,4.9,3.87,1.8,i===1?C.gold:C.green));
}
// 8
{
 const s=page('Ước tính chi phí');
 tab(s,[['Định phí hàng tháng','VNĐ'],['Cloud và backup','1.250.000'],['Tên miền, email, quản trị','250.000'],['Không gian xử lý đơn','4.000.000'],['Nhân sự vận hành','4.500.000'],['Công cụ và hỗ trợ','1.000.000'],['Marketing','3.000.000'],['Tổng định phí','14.000.000']],.65,2.0,[4.0,1.8],{font:14,row:.4});
 tab(s,[['Biến phí mỗi đơn','VNĐ'],['Giá vốn sách (68%)','238.000'],['Đóng gói','8.000'],['Dự phòng thanh toán/COD (1,5%)','5.250'],['Dự phòng chênh lệch giao hàng','6.750'],['Dự phòng hoàn trả và hư hỏng','7.000'],['Tổng biến phí','265.000']],6.7,2.0,[4.4,1.8],{font:14,row:.43});
 footer(s,'Tham chiếu hosting: DigitalOcean Basic Droplet 4 GiB (24 USD/tháng + 20% backup hàng tuần), tỷ giá 25.000đ/USD = 720.000đ. Phần 530.000đ còn lại dành cho lưu trữ thêm và dự phòng. Các khoản khác là giả định kế hoạch cần báo giá. Chưa gồm thuế, lãi vay, khấu hao và đầu tư ban đầu.',5.8,14);
}
// 9
{
 const s=page('2.2.3 Phân tích điểm hòa vốn');
 [['85.000đ','Lãi góp mỗi đơn (350.000 − 265.000)'],['165 đơn','Hòa vốn vận hành mỗi tháng'],['57,75 triệu','Doanh thu sách thuần tại hòa vốn']].forEach(([a,b],i)=>stat(s,a,b,.65+i*4.12,1.5,3.87,1.5,i===1?C.gold:C.green));
 card(s,'Công thức','BEP = FC / (P − VC) = 14.000.000 / 85.000 = 164,71\n\nLàm tròn lên 165 đơn/tháng; lợi nhuận vận hành tại 165 đơn = 25.000đ do làm tròn.\n\nDoanh thu hòa vốn liên tục ≈ 57.647.059đ; chỉ là hòa vốn vận hành, không phải hoàn vốn đầu tư.',.65,3.3,6.2,3.45,{font:16});
 tab(s,[['Kịch bản','Lãi góp','BEP/tháng'],['Cơ sở','85.000','165'],['Giá vốn nhập +10%','61.200','229'],['Định phí +20%','85.000','198']],7.1,3.95,[2.9,1.4,1.25],{font:13,row:.48});
 t(s,'Kiểm tra điều kiện nhà cung cấp trước khi giảm giá để tăng sản lượng.',7.1,6.1,5.5,.6,14,C.gold,false,{italic:true});
}
// 10
{
 const s=page('2.3 Marketing và giữ chân khách hàng');
 tab(s,[['Kênh','Hoạt động dự kiến','Đo lường'],['Tìm kiếm và SEO','Hướng dẫn chọn sách theo trình độ, kỹ năng, edition; liên kết sản phẩm và biểu mẫu hồ sơ','Truy cập tự nhiên, trang sản phẩm, đơn hàng'],['Cộng đồng sinh viên','Demo có xin phép với CLB tiếng Anh đại học và nhóm Facebook','Truy cập giới thiệu, tham gia pilot, mua lần đầu'],['Video ngắn','So sánh sách và ví dụ ngân sách trên TikTok, Facebook','Lượt xem, click liên kết, đơn qua link theo dõi'],['Quảng cáo trả phí','Thử hai thông điệp; dẫn đến bài hướng dẫn hoặc sản phẩm','Lượt hiển thị, click, CAC, đơn hàng']],.65,1.8,[2.4,5.55,4.05],{font:13,row:.57});
 card(s,'Định vị và niềm tin','Chọn tài liệu người học có thể chi trả và thực sự có thời gian học; rõ edition, giá, liên hệ người bán và chính sách đổi trả; không hứa hẹn điểm số.',.65,5.05,6.0,1.85,{font:14,heading:19});
 card(s,'Giữ chân khách hàng','Hồ sơ, yêu thích, lịch sử đơn, cập nhật đơn rõ ràng; thông báo có hàng trở lại khi khách đồng ý, dừng khi họ rút lại đồng ý.',6.9,5.05,5.8,1.85,{font:14,heading:19});
}
// 11
{
 const s=page('2.4 Kế hoạch phát triển và tiến độ');
 const stages=[['Rà soát prototype','Trước 14/11/2026','Catalog, giỏ, checkout, đơn, gợi ý; báo cáo, slide, video'],['Chuẩn bị ra mắt','Tuần 1–2','Xác minh nguồn hàng và chi phí; chính sách, hosting, khóa bí mật, backup, tracking'],['Tích hợp và kiểm thử','Tuần 3–4','Luồng mua, tồn kho, hủy; mobile; khôi phục bản backup'],['Pilot có kiểm soát','Tuần 5–6','30–50 phiên người học; diễn tập xử lý đơn; thử nhu cầu trả tiền'],['Vận hành và kiểm chứng','Tháng 1–12','Tháng 1–3: 60 / 90 / 130 đơn; kiểm chứng hòa vốn trước mở rộng']];
 line(s,1.0,3.1,11.2,0,C.gold);
 stages.forEach(([h,time,b],i)=>{const x=.65+i*2.47;t(s,h,x,1.8,2.2,.9,17,C.green,true,{align:'center'});s.addShape(p.ShapeType.ellipse,{x:x+.85,y:2.95,w:.4,h:.4,fill:{color:i%2?C.gold:C.green},line:{color:C.white,width:1}});t(s,time,x,3.6,2.2,.55,14,C.gold,true,{align:'center'});t(s,b,x,4.3,2.2,1.3,14,C.ink,false,{align:'center'});});
 card(s,'Phụ trách kỹ thuật và rà soát','Bảo: storefront, catalog, tài liệu. Khôi: giỏ, checkout, đơn, giao hàng/thanh toán. Phong: xác thực, hồ sơ, gợi ý, analytics. Rà soát tiến độ và lỗi hàng tuần; sửa lỗi mua hàng và tồn kho trước khi vận hành có thu tiền.',.65,5.7,12.05,1.25,{font:11.5,heading:15});
}
// 12
{
 const s=page('Dự phóng tài chính 12 tháng');
 const vals=[-8.9,-6.4,-3,0.5,3.9,9,15.8,26.8,38.7,49.8,58.3,71];
 s.addChart(p.ChartType.bar,[{name:'Lợi nhuận vận hành',labels:vals.map((_,i)=>String(i+1)),values:vals}],{x:.65,y:1.55,w:7.6,h:5.2,title:'Lợi nhuận vận hành tháng (triệu đồng)',showTitle:true,titleFontFace:'Arial',titleFontSize:16,showLegend:false,showValue:true,dataLabelPosition:'outEnd',dataLabelFormatCode:'0.0',dataLabelFontSize:10,chartColors:[C.green],catAxisLabelFontFace:'Arial',catAxisLabelFontSize:11,valAxisLabelFontFace:'Arial',valAxisLabelFontSize:11,valAxisMinVal:-20,valAxisMaxVal:80,valAxisMajorUnit:20,valGridLine:{color:C.line,width:.6},catGridLine:{style:'none'},showBorder:false});
 [['1.743 triệu','Doanh thu năm (4.980 đơn)'],['255,3 triệu','Lợi nhuận vận hành trước thuế'],['Tháng 4','Tháng đầu có lợi nhuận dương'],['−18,2 triệu','Thâm hụt lũy kế lớn nhất (T3)']].forEach(([a,b],i)=>stat(s,a,b,8.75,1.55+i*1.31,3.9,1.14,i%2?C.gold:C.green,26));
}
// 13
{
 const s=page('2.4.4 KPI và cách đo lường');
 tab(s,[['KPI','Mục tiêu','Đo lường'],['Khách truy cập hàng tháng','2.000 → 30.000','Khách duy nhất đã loại trùng; loại bot và truy cập nội bộ'],['Chuyển đổi người mua','Khoảng 3–3,5%','Người mua duy nhất không hoàn tiền / khách duy nhất tháng'],['AOV sách thuần','350.000đ','Doanh thu sách thuần / đơn hoàn tất không hoàn tiền; loại ship'],['Tăng trưởng doanh thu tháng','So với dự phóng','(Rm − Rm−1) / Rm−1 × 100%'],['Mua lại trong 90 ngày','20% (pilot)','Người mua lại / người mua đầu có đủ 90 ngày theo dõi'],['Chi phí thu hút khách','Pilot: so sánh','Chi tiêu quy thuộc / người mua mới có đơn hoàn tất'],['Phễu gợi ý','Được theo dõi','Lưu hồ sơ, sinh gợi ý, chấp nhận combo, đơn hàng'],['Hài lòng của khách','Rà soát hàng tháng','Đánh giá, số phản hồi và lý do khiếu nại'],['Lãi góp và xử lý đơn','85.000đ/đơn','Doanh thu trừ biến phí; hoàn tiền; giao đúng hẹn']],.45,1.75,[3.3,2.6,6.6],{font:12.6,row:.48});
}
// 14
{
 const s=page('3.1 Thiết kế UI/UX: trang chủ và danh sách sản phẩm');wf(s,'home',.55,1.4,6.05,3.55);wf(s,'catalog',6.85,1.4,5.95,3.55);
 t(s,'Trang chủ: hai điểm bắt đầu (duyệt sách hoặc yêu cầu combo), tìm kiếm và lưới sản phẩm; có trạng thái tải, trống và thử lại.',.65,5.2,5.95,1.1,17);
 t(s,'Danh sách: tìm kiếm, lọc, sắp xếp, phân trang; thẻ có bìa, tên, tác giả, giá và tình trạng còn hàng. Bộ lọc được lưu trên URL.',6.9,5.2,5.8,1.1,17);
}
// 15
{
 const s=page('3.1 Chi tiết sản phẩm và giỏ hàng');wf(s,'detail',.55,1.4,6.05,3.55);wf(s,'cart',6.85,1.4,5.95,3.55);
 t(s,'Chi tiết: bìa, tác giả, NXB, ISBN, mô tả, metadata học tập; nhóm giá, số lượng và thêm giỏ; yêu thích, đánh giá; phản hồi rõ khi cập nhật giỏ hoặc không đủ số lượng.',.65,5.2,5.95,1.3,16.5);
 t(s,'Giỏ hàng: sách, đơn giá, số lượng, thành tiền; đổi hoặc xóa sản phẩm; phí giao hàng tính ở checkout. Combo gợi ý có checkout riêng và giữ nguyên giỏ thường.',6.9,5.2,5.8,1.3,16.5);
}
// 16
{
 const s=page('3.1 Quy trình thanh toán');wf(s,'checkout',.55,1.5,7.0,4.3);
 const steps=['Nhập người nhận, địa chỉ; chọn giao hàng và thanh toán; áp dụng coupon.','Kiểm tra tóm tắt đã xác thực; sửa dữ liệu sai hoặc thay đổi giá/tình trạng còn hàng.','Xác nhận đơn. Thanh toán mô phỏng tiếp tục ở trang chi tiết đơn (thành công, thất bại, hủy); COD bỏ qua thanh toán online.','Xem xác nhận và cập nhật trạng thái; thử thanh toán lại hoặc hủy khi quy tắc cho phép.'];
 steps.forEach((v,i)=>{s.addShape(p.ShapeType.ellipse,{x:8.1,y:1.65+i*1.15,w:.6,h:.6,fill:{color:i%2?C.gold:C.green},line:{color:i%2?C.gold:C.green}});t(s,String(i+1),8.1,1.78+i*1.15,.6,.36,20,C.white,true,{align:'center'});t(s,v,8.95,1.65+i*1.15,3.85,1.05,15.5);});
 t(s,'Tiêu chuẩn 30.000đ · Nhanh 50.000đ. Không xử lý thanh toán thật. Nhãn rõ, thông báo lỗi cụ thể và trạng thái đang xử lý giúp hạn chế bấm lặp.',.65,6.1,7.0,.85,14,C.gold,false,{italic:true});
}
// 17
{
 const s=page('3.2 Nguyên tắc thiết kế thị giác');
 [['FAF8F2','Nền giấy'],['183C31','Xanh đậm'],['93612C','Nâu nhấn']].forEach(([col,cap],i)=>{box(s,.65+i*2.0,1.7,1.75,1.4,col);t(s,'#'+col,.65+i*2,3.3,1.75,.35,13,C.ink,true,{align:'center'});t(s,cap,.65+i*2,3.77,1.75,.3,13,C.muted,false,{align:'center'});});
 stat(s,'11,43:1','Xanh đậm trên nền giấy',6.95,1.7,2.8,1.7);stat(s,'4,96:1','Nâu trên nền giấy',10,1.7,2.7,1.7,C.gold);
 t(s,'Cả hai vượt mức WCAG AA 4,5:1; vẫn cần kiểm tra bàn phím, trình đọc màn hình và thiết bị di động.',6.95,3.65,5.75,.85,14,C.muted,false,{italic:true});
 [['Bố cục và điều hướng','Header nhất quán, phân cấp rõ.\nDễ tiếp cận cả duyệt sách và chọn theo hướng dẫn.'],['Chữ và tính dễ dùng','Tiêu đề Georgia; nội dung Segoe UI/Arial.\nGiá hiển thị rõ; tổng tiền do server xác nhận.'],['Responsive và tiếp cận','Lưới thu gọn trên màn hình nhỏ.\nBỏ qua điều hướng, focus, nhãn, alt và giảm chuyển động.']].forEach(([a,b],i)=>card(s,a,b,.65+i*4.12,4.8,3.87,1.95,{font:14,heading:17}));
}
// 18
{
 const s=page('4.1 Công nghệ và kiến trúc');
 [['Trình duyệt','React 19 · Router · Redux Toolkit · Ant Design · Axios'],['Express API','Node.js, Express 5: xác thực, quy tắc nghiệp vụ, transaction'],['Cơ sở dữ liệu','MySQL 8.4: schema, ràng buộc và transaction']].forEach(([a,b],i)=>{stat(s,a,b,.65+i*4.12,1.65,3.72,1.8,i===1?C.gold:C.green,25);if(i<2)line(s,4.4+i*4.12,2.45,.28,0,C.gold,true);});
 card(s,'Vì sao tự xây stack','Tái sử dụng nhà sách hiện có; dễ thêm metadata học tập và quy tắc giao dịch.\nLinh hoạt hơn Shopify hoặc WooCommerce.\nNhóm làm chủ logic thương mại, quản trị và triển khai.',.65,3.85,6.0,2.8,{font:16});
 card(s,'Triển khai','Docker Compose: MySQL, migration, seed, backend, frontend.\nNginx phục vụ frontend; image Node 24.\nTrình duyệt không kết nối trực tiếp với MySQL.',6.9,3.85,5.8,2.8,{font:16});
}
// 19
{
 const s=page('4.1 Chức năng thương mại và bảo mật');
 tab(s,[['Phân hệ','Hành vi đã hiện thực','Giới hạn hiện tại'],['Sản phẩm','Tìm kiếm, lọc, phân trang; quản trị','Catalog demo nhỏ'],['Giỏ hàng','Đổi/xóa số lượng; server kiểm tra tồn kho','Không giữ chỗ tồn kho'],['Thanh toán','COD và mô phỏng thành công/thất bại/hủy/thử lại','Không có cổng thanh toán thật'],['Đơn hàng','Lịch sử, luồng admin, kiểm soát việc hủy','Không theo dõi qua hãng vận chuyển'],['Bảo mật','bcrypt, JWT 1 giờ, kiểm tra quyền, truy vấn tham số hóa','Cần kiểm thử bên ngoài và gia cố']],.65,2.0,[2.0,6.1,4.0],{font:13.6,row:.49});
 card(s,'Tính đúng đắn của giao dịch','Transaction và khóa dòng trong database; checkout idempotent; challenge đặt lại mật khẩu dùng một lần lưu trong MySQL; truy cập demo public qua HTTPS bằng Cloudflare.',.65,5.3,12.05,1.5,{font:15.5,heading:20});
}
// 20
{
 const s=page('4.1.4 Bằng chứng triển khai và demo công khai');
 [['Healthy','MySQL, backend, frontend (Docker Compose)'],['Exit 0','Job migration và seed'],['HTTPS','Truy cập công khai qua Cloudflare Quick Tunnel'],['49b91cf','Commit cơ sở (PR 13 đã merge)']].forEach(([a,b],i)=>stat(s,a,b,.65+i*3.08,1.5,2.85,1.65,i%2?C.gold:C.green,27));
 card(s,'Demo công khai tạm thời','https://kits-piece-cdna-cable.trycloudflare.com\n\nTunnel chuyển tiếp tới Nginx frontend, Nginx proxy API tới Express; MySQL vẫn nằm trong Docker local.\n\nĐã xác nhận truy cập công khai.',.65,3.5,6.0,3.3,{font:16});
 card(s,'Giới hạn và kế hoạch hosting','Tạm thời: máy host, Docker và tunnel phải tiếp tục chạy; phiên mới có hostname mới.\n\nTruy cập được chưa chứng minh mọi luồng mua đã kiểm thử public.\n\nKế hoạch: VPS Linux sau HTTPS, hạn chế truy cập DB, backup ngoài host.',6.9,3.5,5.8,3.3,{font:16});
}
// 21
{
 const s=page('4.1.5–4.2 Kiểm chứng và cài đặt');
 [['171','Test backend đạt (20 hồ sơ)'],['110','Test frontend, 15 bộ test'],['Đạt','Build production, kiểm tra bundle và seed']].forEach(([a,b],i)=>stat(s,a,b,.65+i*4.12,1.5,3.87,1.45,i===1?C.gold:C.green));
 card(s,'Cài đặt local (Docker)','git clone repo, sau đó git checkout 49b91cf\nSao chép Back-end/.env.docker.example thành .env; đặt JWT_SECRET ngẫu nhiên.\ndocker compose --profile app up -d --build\nMở http://localhost:3000',.65,3.3,6.0,3.05,{font:15});
 card(s,'Truy cập công khai tạm thời','Chạy tunnel cloudflared đến http://frontend:80 trong cửa sổ riêng.\nĐặt FRONTEND_ORIGINS (.env ở root) và FRONTEND_URL (Back-end/.env) thành URL public.\nTạo lại backend, khởi động lại frontend; giữ tunnel chạy.',6.9,3.3,5.8,3.05,{font:15});
 footer(s,'Gói nộp: source, BookHubVN.sql, migrations, seeds, INSTALLATION-INSTRUCTIONS.md. Kết quả test là dữ liệu lịch sử, không phải lần chạy mới trên 49b91cf.',6.6,11.5);
}
// 22
{
 const s=page('5.1–5.2 Tính năng nâng cao: chọn sách theo ràng buộc');
 const steps=[['Hồ sơ học tập','Mục tiêu, trình độ, kỹ năng, ngân sách, thời gian, sách đã học.'],['Lọc ứng viên','Sách hiển thị, còn hàng, hợp lệ; loại sách đã học.'],['Chấm điểm','Độ phù hợp mục tiêu, trình độ, kỹ năng, giai đoạn và ngân sách.'],['Tiên quyết','Khi sinh sẽ thêm sách bắt buộc; khi sửa báo sách còn thiếu.'],['Kiểm tra combo','Ngân sách, phút học khả dụng, tối đa sáu sách.'],['Kết quả','COMPLETE / PARTIAL / NONE và thứ tự học; sửa có thể INVALID.']];
 steps.forEach(([a,b],i)=>card(s,`${i+1}. ${a}`,b,.65+(i%3)*4.12,1.55+Math.floor(i/3)*1.85,3.87,1.55,{font:13.8,heading:18}));
 card(s,'Công thức chấm điểm','score = 100 × (0,35·Mục tiêu + 0,25·Trình độ + 0,20·Kỹ năng + 0,10·Giai đoạn + 0,10·Ngân sách). Không phải xác suất học thành công. Tối đa 15 ứng viên: duyệt tập con; trên 15: tham lam có giới hạn, không bảo đảm tối ưu toàn cục.',.65,5.5,12.05,1.35,{font:13.3,heading:18});
}
// 23
{
 const s=page('5.3 Phân tích và đánh giá');
 [['184,04 ms','Thời gian trung bình (20 ca)'],['678,33 ms','Thời gian lớn nhất (P17)'],['20','Hồ sơ kiểm thử tổng hợp']].forEach(([a,b],i)=>stat(s,a,b,.65+i*4.12,1.5,3.87,1.65,i===1?C.gold:C.green,30));
 tab(s,[['Tình huống','Kết quả ghi nhận','Ý nghĩa'],['P03: ngân sách bằng 0','VALIDATION_ERROR','Đầu vào sai bị từ chối'],['P09: chu trình tiên quyết','INVALID_CYCLE','Không chấp nhận chu trình'],['P10: quỹ thời gian chặt','NONE','Có thể từ chối tổ hợp bất khả thi'],['P17: nhánh heuristic','COMPLETE, 4 sách','Nhánh cho nhiều ứng viên'],['P20: thay thế sách','COMPLETE, 1 sách','Tình huống chọn sách thay thế']],.65,3.85,[3.5,3.2,5.35],{font:13.8,row:.43});
 footer(s,'Số đo test lịch sử, không phải bảo đảm production hoặc bằng chứng trên người học thật. INVALID_CYCLE là nhãn fixture; đánh giá combo trả INVALID kèm PREREQUISITE_CYCLE.',6.68,11.3);
}
// 24
{
 const s=page('1.1.6 Sẵn sàng tuân thủ quy định Việt Nam và giới hạn');
 card(s,'Cơ sở pháp lý','Luật Thương mại điện tử 122/2025/QH15 (hiệu lực 01/07/2026).\n\nLuật Bảo vệ dữ liệu cá nhân 91/2025/QH15 (01/01/2026).\n\nLuật Bảo vệ quyền lợi người tiêu dùng 19/2023/QH15.',.65,1.6,6.0,3.35,{font:16});
 card(s,'Trước khi ra mắt thương mại','Rà soát thủ tục kinh doanh và website; công khai thông tin người bán.\n\nCông bố chính sách giao hàng, đổi trả, hoàn tiền và khiếu nại.\n\nXác định cách xử lý dữ liệu cá nhân; dùng sản phẩm chính hãng, có phép.',6.9,1.6,5.8,3.35,{font:16});
 card(s,'Lưu ý quan trọng','Prototype chạy Docker local, thanh toán mô phỏng; chưa được chứng nhận tuân thủ pháp lý.\nDoanh số, dự phóng tài chính và nhu cầu vẫn là đề xuất, cần được kiểm chứng qua pilot.',.65,5.25,12.05,1.5,{font:17});
}
// 25
{
 const s=page('Kết luận và bước tiếp theo');
 card(s,'Kết quả đạt được','Luồng mua đầy đủ (duyệt, giỏ, thanh toán mô phỏng, đơn hàng) và demo public tạm thời.\n\nCombo có giải thích trong giới hạn ngân sách và thời gian.\n\nKế hoạch kinh doanh có hòa vốn và KPI.',.65,1.55,6.0,3.45,{font:17});
 card(s,'Bước tiếp theo','Chuyển từ tunnel tạm sang triển khai VPS ổn định (HTTPS).\n\nPhỏng vấn 30–50 người học; so sánh tự duyệt và chọn có hướng dẫn.\n\nLấy báo giá nhà cung cấp; kiểm chứng nhu cầu trả tiền.',6.9,1.55,5.8,3.45,{font:17});
 box(s,.65,5.25,12.05,1.5,C.green,C.green);t(s,'Cảm ơn đã lắng nghe!',.9,5.55,11.55,.65,35,C.white,true,{align:'center',fontFace:'Georgia'});t(s,'Hỏi đáp · github.com/giabao182/StudyShelf-English',.9,6.3,11.55,.35,16,'E7D8B9',false,{align:'center'});
}
fs.mkdirSync(OUT,{recursive:true});
p.writeFile({fileName:path.join(OUT,'StudyShelf-English-Original-VI.pptx')}).then(()=>{fs.writeFileSync(path.join(WORK,'translation-text.json'),JSON.stringify(records,null,2));console.log(`Created ${n} slides`);});
