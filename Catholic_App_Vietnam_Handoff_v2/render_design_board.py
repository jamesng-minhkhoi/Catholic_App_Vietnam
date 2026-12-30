from PIL import Image, ImageDraw, ImageFont
from pathlib import Path
W,H=1536,1110
im=Image.new('RGB',(W,H),'#EFEEE9');d=ImageDraw.Draw(im)
P='/usr/share/fonts/truetype/noto/'
def f(size,bold=False,serif=False):
    return ImageFont.truetype(P+('NotoSerif' if serif else 'NotoSans')+('-Bold.ttf' if bold else '-Regular.ttf'),size)
def txt(x,y,s,size=20,color='#24201C',bold=False,serif=False,anchor=None):
    d.text((x,y),s,font=f(size,bold,serif),fill=color,anchor=anchor)
def rr(x,y,w,h,fill,rad=12,outline=None,width=1):d.rounded_rectangle((x,y,x+w,y+h),rad,fill=fill,outline=outline,width=width)
def line(x,y,x2,y2,c,w=2):d.line((x,y,x2,y2),fill=c,width=w)
def icon(kind,x,y,c,sz=24):
    # geometric editable original line icons
    q=sz/24; T=lambda a,b:(round(x+a*q),round(y+b*q)); lw=max(2,round(2*q))
    if kind=='home':
      d.line([T(2,11),T(12,3),T(22,11),T(21,21),T(15,21),T(15,14),T(9,14),T(9,21),T(3,21),T(3,11)],fill=c,width=lw,joint='curve')
    elif kind=='calendar':
      d.rounded_rectangle((*T(2,4),*T(22,22)),radius=3,outline=c,width=lw);d.line([T(2,10),T(22,10)],fill=c,width=lw);d.line([T(7,1),T(7,7)],fill=c,width=lw);d.line([T(17,1),T(17,7)],fill=c,width=lw)
    elif kind=='book':
      d.line([T(12,21),T(3,18),T(3,4),T(12,7),T(21,4),T(21,18),T(12,21),T(12,7)],fill=c,width=lw,joint='curve')
    elif kind=='church':
      d.line([T(12,1),T(12,7),T(5,13),T(5,22),T(19,22),T(19,13),T(12,7)],fill=c,width=lw,joint='curve');d.line([T(8,4),T(16,4)],fill=c,width=lw);d.line([T(10,22),T(10,16),T(14,16),T(14,22)],fill=c,width=lw)
    elif kind=='more':
      for xx in [4,12,20]:d.ellipse((*T(xx-1.5,10.5),*T(xx+1.5,13.5)),fill=c)
    elif kind=='pray':
      d.line([T(12,2),T(12,22)],fill=c,width=lw);d.line([T(5,9),T(19,9)],fill=c,width=lw)
    elif kind=='chev':d.line([T(8,5),T(15,12),T(8,19)],fill=c,width=lw)
    elif kind=='pin':
      d.ellipse((*T(5,2),*T(19,16)),outline=c,width=lw);d.line([T(6,12),T(12,22),T(18,12)],fill=c,width=lw);d.ellipse((*T(10,7),*T(14,11)),fill=c)
    elif kind=='settings':
      d.ellipse((*T(3,3),*T(21,21)),outline=c,width=lw);d.ellipse((*T(9,9),*T(15,15)),outline=c,width=lw)
    elif kind=='bell':
      d.arc((*T(5,4),*T(19,19)),180,360,fill=c,width=lw);d.line([T(5,12),T(5,18),T(2,19),T(22,19),T(19,18),T(19,12)],fill=c,width=lw);d.ellipse((*T(11,21),*T(13,23)),fill=c)
def row(x,y,w,title,sub,ic,p,muted,bg,border,compact=False):
    rr(x,y,w,70,bg,10,outline=border);rr(x+12,y+15,40,40,p+'',11);icon(ic,x+21,y+24,'#FFFFFF',22)
    txt(x+65,y+11,title,17,'#24201C',True);txt(x+65,y+35,sub,13,muted);icon('chev',x+w-31,y+23,muted,20)
def render(col):
    x=50+col*496; px=x+52; py=184; pw=388; ph=782
    variants=[
      ('A','Sách lễ hiện đại','Khuyên chọn','#F8F5EF','#FFFDF8','#7B2028','#24201C','#6C655C','#DAD0C4','#B68B4C',True),
      ('B','Tiện ích Công giáo','Gọn, trực quan','#FFFFFF','#F5F5F6','#A61C27','#16191D','#52606D','#DCE1E7','#A61C27',False),
      ('C','Không gian tĩnh nguyện','Ấm áp, nhẹ nhàng','#FFF8E9','#FFFFFF','#762E35','#27342B','#566156','#DDD2BE','#AB8E55',True)
    ]; k,title,tag,base,surface,primary,ink,muted,border,gold,serif=variants[col]
    rr(x,112,42,42,primary,10);txt(x+21,133,k,24,'white',True,anchor='mm')
    txt(x+57,106,title,25,ink,True,serif);txt(x+58,144,tag,15,muted,True)
    rr(px-7,py-7,pw+14,ph+14,'#242423',35)
    rr(px,py,pw,ph,base,29)
    # phone status, header
    txt(px+23,py+12,'9:41',13,ink,True);rr(px+pw-49,py+17,22,9,base,2,outline=ink);rr(px+pw-47,py+19,16,5,ink,1);rr(px+pw-25,py+20,2,3,ink,1)
    txt(px+20,py+48,'Ngày Mới',24,ink,True,serif);icon('bell',px+pw-47,py+51,primary,25)
    txt(px+20,py+87,'Thứ Tư, 30 tháng 12',15,muted,True);txt(px+pw-20,py+87,'Qui Nhơn',13,primary,True,anchor='ra')
    cx=px+17; cw=pw-34
    if col==0:
      rr(cx,py+123,cw,247,surface,13,outline=border)
      line(cx+17,py+143,cx+17,py+342,primary,4)
      txt(cx+31,py+140,'MÙA GIÁNG SINH',13,primary,True)
      txt(cx+31,py+170,'Tuần Bát Nhật',29,ink,True,True)
      txt(cx+31,py+210,'Giáng Sinh',29,ink,True,True)
      d.ellipse((cx+33,py+260,cx+47,py+274),fill='#FFFFFF',outline=muted,width=1);txt(cx+55,py+254,'Màu áo lễ: Trắng',15,muted)
      rr(cx+31,py+300,cw-62,52,primary,10);txt(cx+cw/2,py+326,'Đọc bài hôm nay',17,'white',True,anchor='mm')
    elif col==1:
      txt(cx,py+125,'Hôm nay',27,ink,True)
      for i,num in enumerate(['28','29','30','31','1','2','3']):
        dx=cx+i*50
        txt(dx+21,py+164,['T2','T3','T4','T5','T6','T7','CN'][i],12,muted,anchor='ma')
        if i==2:rr(dx+2,py+186,39,40,primary,10);txt(dx+21,py+205,num,18,'white',True,anchor='mm')
        else:txt(dx+21,py+205,num,18,ink,True,anchor='mm')
      rr(cx,py+236,cw,133,surface,11,outline=border)
      txt(cx+16,py+246,'Tuần Bát Nhật Giáng Sinh',18,ink,True)
      txt(cx+16,py+277,'Mùa Giáng Sinh   •   Áo lễ: Trắng',13,muted)
      rr(cx+14,py+307,cw-28,47,primary,9);txt(cx+cw/2,py+330,'Đọc bài hôm nay',16,'white',True,anchor='mm')
    else:
      rr(cx,py+123,cw,247,'#EADBC2',14)
      # abstract chapel arch original geometric drawing
      ax=cx+cw-105; ay=py+139
      d.rounded_rectangle((ax,ay,ax+86,ay+124),43,fill='#D6C19A')
      d.rounded_rectangle((ax+10,ay+10,ax+76,ay+114),33,outline='#FFF8E9',width=2)
      line(ax+43,ay+19,ax+43,ay+90,'#766345',4);line(ax+21,ay+45,ax+65,ay+45,'#766345',4)
      txt(cx+17,py+139,'MÙA GIÁNG SINH',12,primary,True)
      txt(cx+17,py+174,'Tuần Bát Nhật',24,ink,True,True);txt(cx+17,py+207,'Giáng Sinh',24,ink,True,True)
      txt(cx+17,py+256,'Áo lễ: Trắng',14,muted,True)
      rr(cx+17,py+300,cw-34,52,primary,12);txt(cx+cw/2,py+326,'Đọc bài hôm nay',17,'white',True,anchor='mm')
    txt(cx,py+390,'Lời Chúa hôm nay',21,ink,True,serif)
    rr(cx,py+428,cw,106,surface,10,outline=border)
    txt(cx+15,py+441,'Bài đọc I',14,primary,True);txt(cx+15,py+464,'1 Ga 2,12–17',18,ink,True,serif);line(cx+15,py+490,cx+cw-15,py+490,border,1);txt(cx+15,py+499,'Tin Mừng  ·  Lc 2,36–40',15,ink);icon('chev',cx+cw-27,py+456,primary,18)
    row(cx,py+547,cw,'Tìm giờ lễ','Tìm theo nhà thờ hoặc khu vực','pin',primary,muted,surface,border)
    row(cx,py+626,cw,'Cầu nguyện','Giờ Kinh và kinh nguyện','pray',primary,muted,surface,border)
    # bottom tab
    rr(px+1,py+711,pw-2,69,surface,24);line(px+12,py+711,px+pw-12,py+711,border,1)
    labels=['Hôm nay','Lịch','Kinh Thánh','Nhà thờ','Thêm'];ics=['home','calendar','book','church','more']
    for i,(lab,ic) in enumerate(zip(labels,ics)):
        mid=px+pw*(i+.5)/5; c=primary if i==0 else muted
        if i==0:rr(mid-23,py+717,46,29,base,13)
        icon(ic,mid-11,py+720,c,22);txt(mid,py+751,lab,11,c,i==0,anchor='ma')
    # palette
    for j,c in enumerate([base,surface,primary,ink,muted,gold]):
        rr(x+15+j*53,993,44,26,c,5,outline='#D0C9BD')
    foot=['Trang nghiêm · chữ dễ đọc','Ưu tiên tra cứu · ít trang trí','Cảm xúc · thêm minh họa'][col]
    txt(x+15,1034,foot,17,ink,True)
txt(50,30,'CHỌN HƯỚNG GIAO DIỆN',18,'#7B2028',True)
txt(50,57,'Lịch Công Giáo: Ngày Mới',38,'#24201C',True,True)
txt(W-50,55,'Ba concept · cùng một chức năng',16,'#68635C',anchor='ra')
for i in range(3):render(i)
txt(W-50,1080,'Minh họa UI · nội dung mẫu theo lịch Giáo phận Qui Nhơn, không phải app đang chạy.',13,'#68635C',anchor='ra')
im.save(Path(__file__).with_name('Visual_Comparison.png'),optimize=True)
