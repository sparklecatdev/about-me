// The gallery and reel draw the same artwork at different sizes and times.
// Coordinates are centered, with 600 units on the shorter side.
function poster(project) {
  const canvas = document.createElement("canvas");
  canvas.className = "poster";
  canvas.setAttribute("aria-hidden", "true");
  const c = canvas.getContext("2d", {alpha: false});
  const ink = "#151310", cream = "#fff5df", orange = "#ff501c";
  const lemon = "#ffe258", lilac = "#b99bfc", blue = "#283ec8";
  const {PI, sin, cos, exp} = Math;
  const turn = 2 * PI;
  let t, beat, hit, w, h, spin, speed;

  function paint(fill, stroke, weight) {
    if (fill) { c.fillStyle = fill; c.fill() }
    if (stroke) { c.strokeStyle = stroke; c.lineWidth = weight; c.stroke() }
  }
  function box(x,y,width,height,fill,r=0,stroke,weight=4) {
    c.beginPath();
    c.roundRect(x,y,width,height,r);
    paint(fill,stroke,weight);
  }
  function oval(x,y,rx,ry,fill,stroke,weight=3,angle=0) {
    c.beginPath();
    c.ellipse(x,y,Math.abs(rx),Math.abs(ry),angle,0,turn);
    paint(fill,stroke,weight);
  }
  function disk(x,y,r,fill,stroke,weight) { oval(x,y,r,r,fill,stroke,weight) }
  function path(coords, color, weight=3, fill=null) {
    c.beginPath();
    for (let i=0; i<coords.length; i+=2) c.lineTo(coords[i],coords[i+1]);
    paint(fill,color,weight);
  }
  function print(text,x,y,size,color,font="Anton, Impact, sans-serif") {
    c.font = size + "px " + font;
    c.fillStyle = color;
    c.fillText(text,x,y);
  }
  function place(x,y,a,scale,draw) {
    c.save();
    c.translate(x,y);
    c.rotate(a);
    c.scale(scale,scale);
    draw();
    c.restore();
  }
  function star(x,y,r,color,a=0,points=4) {
    place(x,y,a,r,()=>{
      c.beginPath();
      for (let i=0; i<points*2; i++) {
        const len = i%2 ? .29 : 1;
        c.lineTo(len*cos(i*PI/points), len*sin(i*PI/points));
      }
      c.fillStyle = color;
      c.fill();
    });
  }
  function field(color) { c.fillStyle=color; c.fillRect(-w,-h,w*2,h*2) }
  function terminal() {
    field(orange);
    disk(60,-32,214,lemon);
    for (let i=0; i<10; i++) box(-180,-25+i*20,475,2+i*1.53,orange);
    // A vanishing point just behind the window.
    for (let j=0; j<Math.ceil(Math.sqrt(h/590)*9)+1; j++) {
      const u=(j+t%1)/9;
      const a=45+u*u*590, b=45+(u+1/9)**2*590;
      for (let k=-12+j%2; k<12; k+=2) {
        path([k*a*.7,a,(k+1)*a*.7,a,(k+1)*b*.7,b,k*b*.7,b],null,0,ink);
      }
    }
    for (let i=0; i<5; i++) {
      const d = i-2, spread = 22+11*sin(t*PI)+hit*9;
      place(d*spread,d*-spread*.73-15+12*sin(t*PI),-.14+.035*d+.055*sin(t*PI),1,()=>{
        box(-210,-135,420,270,i===4?ink:cream,17,ink,6);
        box(-199,-125,398,33,i===4?orange:ink,9);
        for (let j=0;j<3;j++) disk(-175+j*18,-109,5,cream);
        if (i<4) return;
        path([-155,-39,-103,6,-155,51],cream,19);
        for (let k=0;k<3;k++) {
          const length = Math.min(1,Math.max(0, (t%2)*3.1-k));
          if (length) box(-65,-46+39*k,[205,142,179][k]*length,18,[lemon,cream,orange][k],3);
        }
        if (beat%1<.65) box(-65,75,51,12,cream);
      });
    }
    star(-272,-154,47+hit*30,cream,t);
    star(285,106,75+hit*16,lemon,-t,7);
  }
  function type() {
    field(lilac);
    for(let i=0;i<27;i++) {
      const a=i*PI/27+t*.35;
      oval(0,0,285+sin(a*6+t)*54,86+cos(t*PI)*27,null,ink,2,a);
    }
    const a=.37*t;
    for(let i=0;i<12;i++) {
      const b=a+i*PI/6, r=184+sin(t*PI)*24;
      disk(cos(b)*r,sin(b)*r,40+hit*8,ink,ink);
    }
    disk(0,0,200+hit*13,orange,ink,6);
    place(0,0,.13*sin(t*PI),1+hit*.08,()=>{
      const initial=Array.from(project.title)[0].toUpperCase();
      print(initial,6,20,389,ink,"Georgia, serif");
      print(initial,-6,9,389,cream,"Georgia, serif");
    });
    for(let i=0;i<5;i++) {
      const b=a*2+i*turn/5;
      star(245*cos(b),245*sin(b),35+hit*10,lemon,b,5);
    }
    oval(0,0,390,124,null,cream,4,.43*sin(t*1.6));
    disk(390*cos(t*PI)*cos(.43*sin(t*1.6))-124*sin(t*PI)*sin(.43*sin(t*1.6)),
      390*cos(t*PI)*sin(.43*sin(t*1.6))+124*sin(t*PI)*cos(.43*sin(t*1.6)),17,cream,ink);
  }
  function sound() {
    field(blue);
    for(let i=-Math.ceil(w/18);i<=w/18;i++) {
      const amp=16+(120+hit*85)*(.5+.5*cos(i*.2+t*PI*2))*(.72+.28*sin(3*i+t*11));
      box(i*18,-amp,10,amp*2,i%4?lilac:cream,5);
    }
    for(let j=0;j<3;j++) {
      const coords=[];
      for(let x=-w;x<=w;x+=5) coords.push(x,120*sin(x*.02-t*6+j*.4)*cos(x*.004+t));
      path(coords,lemon,3);
    }
    place(-26,0,t*3.5+spin,1+hit*.065,()=>{
      disk(0,0,230,ink,cream,5);
      for (let i=0;i<18;i++) disk(0,0,106+i*6.5,null,i%3?"#353238":"#5e5964",2);
      for (let i=0;i<2;i++) {
        c.rotate(PI);
        c.beginPath(); c.arc(0,0,225,0,.61); c.arc(0,0,99,.61,0,true); paint("#ffffff26");
      }
      disk(0,0,99,orange);
      disk(0,0,89,null,ink,2);
      print(project.title.split(" ")[0].slice(0,5).toUpperCase(),0,-44,40,ink);
      star(0,38,36,lemon,0,8);
      disk(0,0,12,cream,ink,4);
    });
    place(220,-182,.11*sin(t*1.56),1,()=>{
      disk(0,0,48,ink,cream);
      disk(0,0,30,lilac,ink);
      const arm=[0,0,0,208,-64,281];
      path(arm,ink,26);path(arm,cream,14);
      place(-63,279,.72,1,()=>box(-22,-32,44,88,lemon,6,ink,6));
    });
  }
  function paper() {
    field(lemon);
    for (let i=-9;i<10;i++) {
      const x=i*122+(t*90)%122;
      path([x-h,-h,x+h,h],orange,4);
    }
    place(-30,18,-.14+.06*sin(t*PI),1,()=>{
      for(let i=0;i<5;i++) {
        place(0,134,(i-3)*(.29+.17*cos(t*PI)+hit*.09),1,()=>{
          box(-151,-360,302,429,ink,9);
          box(-158,-370,302,429,[orange,lilac,cream,blue,cream][i],9,ink,5);
          if(i!==4) return;
          for(let j=0;j<7;j++) disk(-121+38*j,-342,7,ink);
          box(-122,-306,146,28,ink);
          for(let j=0;j<5;j++) box(-123,-248+j*34,j===4?133:229,9,ink);
          const end=(t%2)*112;
          const point=x=>-27+18*sin(x*.11+t)*cos(.03*x);
          const line=[];
          for(let x=0;x<=end;x+=2) line.push(-122+x,point(x));
          path(line,blue,7);
          place(-122+end,point(end),.72+.06*cos(beat*PI),1,()=>{
            box(-23,-316,46,260,orange,4,ink,5);
            box(-23,-316,46,47,lilac,4,ink,5);
            box(-23,-270,46,24,ink);
            path([-23,-56,0,0,23,-56,-23,-56],ink,5,cream);
            path([-9,-20,0,0,9,-20],null,0,ink);
          });
        });
      }
    });
    star(235,-118,56+hit*22,ink,t,7);
    star(-251,-221,37,cream,t);
  }
  function keys() {
    field(ink);
    place(0,0,-.21+.045*cos(t*PI),.97+.035*hit,()=>{
      for(let row=-4;row<=4;row++) {
        for(let col=-6;col<=6;col++) {
          const center = !row && Math.abs(col)<=1;
          const age = (beat-col+6)%3;
          const down = center ? exp(-age*6) : exp(-((beat+col*.57+row+20)%4)*7);
          const x=col*159+(row%2)*67, y=row*155+down*27;
          const face=center?[orange,lemon,lilac][col+1]:cream;
          box(x-76,y-73,152,161-down*27,center?face:"#928779",23,ink,6);
          box(x-75,y-74,150,133,face,21,ink,6);
          const k=center?["kh","zh","ng"][col+1]:String.fromCharCode(65+(row*11+col+78)%26);
          print(k,x,y-5,center?78:55,ink);
          if(center && age<.76) {
            for(let j=0;j<7;j++) {
              const a=j*turn/7, r=77+age*80;
              star(x+cos(a)*r,y+sin(a)*r,31*(1-age),orange,a+age);
            }
          }
        }
      }
    });
  }
  function signal() {
    field(ink);
    for(let i=-15;i<=15;i++) {
      const y=i*58+(t*58)%58;
      path([-w,y,w,y],"#493b52",1.5);
      path([i*58,-h,i*58,h],"#493b52",1.5);
    }
    const r=186+hit*12;
    for (let j=0;j<3;j++) {
      const a=(t*.5+j/3)%1;
      disk(0,0,r+350*a,null,"rgba(255,230,200,"+(1-a)+")",3);
    }
    place(0,0,-.33+.13*sin(t*1.57),1,()=>{
      disk(0,0,r,blue,lilac,5);
      for(let i=0;i<10;i++) oval(0,0,r*cos(i*PI/10+t),r,null,lilac,2.5);
      for(let i=-6;i<=6;i++) {
        const a=i*PI/14;
        oval(0,sin(a)*r*.978,r*cos(a),r*cos(a)*.19,null,lilac,2);
      }
      for(let i=0;i<3;i++) {
        const a=i*PI/3;
        place(0,0,a,1,()=>{
          oval(0,0,335,95,null,cream,3);
          const b=t*2.1+i*turn/3;
          disk(335*cos(b),95*sin(b),21+hit*6,[orange,lemon,cream][i],ink,4);
        });
      }
    });
    star(258,-165,51,orange,t,6);
    star(-236,200,32,cream,-t);
  }

  // A rounded five-point star, printed in layers for a thick enamel edge.
  const enamel = new Path2D();
  for (let i=0; i<10; i++) {
    const a=i*PI/5-PI/2, r=i%2 ? 113 : 223;
    const corner=i%2 ? 14 : 30;
    const x=r*cos(a), y=r*sin(a);
    const side=i%2 ? 223 : 113;
    const point=sign=>[x+(side*cos(a+sign*PI/5)-x)*corner/145,
      y+(side*sin(a+sign*PI/5)-y)*corner/145];
    if (!i) enamel.moveTo(...point(-1));
    else enamel.lineTo(...point(-1));
    enamel.quadraticCurveTo(x,y,...point(1));
  }
  enamel.closePath();

  function charm(x,y,angle,size,face,edge,blink) {
    place(x,y,angle,size,()=>{
      c.strokeStyle=ink;
      c.lineWidth=8;
      for (let j=6;j>=0;j--) {
        c.save();
        c.translate(-2*j,4*j);
        c.fillStyle=j?edge:face;
        if (j===6 || !j) c.stroke(enamel);
        c.fill(enamel);
        c.restore();
      }
      c.stroke(enamel);
      c.save();
      c.clip(enamel);
      for (let row=0;row<13;row++) {
        for (let i=-10;i<=10;i++) disk(15*i+(row%2)*7,80+row*11-5*i,1+row*.35,edge);
      }
      c.restore();
      path([-53,-84,-13,-167],cream,10);
      disk(-61,-65,6,cream);
      const gaze=5*sin(t*2);
      for (const d of [-1,1]) {
        oval(d*73,33,19,10,edge);
        place(d*39,-6,-.04,1,()=>{
          c.scale(1,blink);
          oval(gaze,0,17,40,ink);
          star(gaze-3,-14,10,cream,t*.4);
        });
      }
      c.beginPath();
      c.moveTo(-22,43);
      c.bezierCurveTo(-13,68,13,68,22,43);
      paint(null,ink,7);
    });
  }

  function stars() {
    field("#201543");
    for (let j=0;j<126;j++) {
      const a=j*2.4+.055*t;
      const f=(j*.319+t*(.14+.025*(j%4)))%1;
      const r=85+f*f*650;
      const len=(8+hit*11+speed*132)*f*f;
      const color=[lilac,"#60488e",cream,"#8b62d6"][j%4];
      path([cos(a)*r,sin(a)*r,cos(a)*(r+len),sin(a)*(r+len)],color,1+j%4);
      if (j%9===0) star(cos(a)*r,sin(a)*r,6+11*f,color,t);
    }
    for (let i=0;i<4;i++) oval(0,0,330+i*36,102+i*17,null,"#916bd5",1.6,-.55);
    const lift=17*sin(t*PI);
    place(0,lift,-.42,1,()=>{
      for (let i=0; i<6; i++) {
        c.beginPath();
        const y=(i-2.5)*32;
        c.moveTo(0,y);
        c.bezierCurveTo(-300,y-172+lift,-356,y+128-lift,-730,y-45);
        c.lineTo(-2*w-730,y-45-w);
        paint(null,[ink,orange,lemon,cream,lilac,ink][i],i===0||i===5?6:35);
      }
    });
    const blink=1-.94*exp(-(((t%3)-2.5)**2)*190);
    charm(0,lift-14,.18+.14*sin(PI*t/2)+spin,1.03+hit*.046,lemon,"#ff8c2c",blink);
    for (let i=0;i<2;i++) {
      const a=t*PI*.5+i*PI;
      const x=cos(a)*325, y=sin(a)*223;
      const size=.32+sin(a)*.075;
      charm(x,y,.42*cos(a)-.26,size,i?lilac:cream,i?"#8764ee":"#ff6845",1);
    }
    star(178,-155,52+hit*35,cream,.12*t);
    star(-157,175,35+hit*18,cream,-t*.25);
    star(229,126,43+hit*17,lemon,.1*t,6);
  }

  // Fly through a spiral of screen-printed checks into the title and credits.
  function tunnel() {
    const end=project.art==="outro";
    const radius=Math.hypot(w,h);
    field(end ? lemon : orange);
    const phase=(t*1.5)%2;
    const gap=turn/28;
    for (let row=-2;row<11;row++) {
      const a=radius*((row+phase)/11)**2;
      const b=radius*((row+phase+1)/11)**2;
      if (b<a) continue;
      const start=t*.54+row%2*gap+a/radius;
      for (let col=0; col<28; col+=2) {
        const angle=start+col*gap, next=angle+(b-a)/radius;
        c.beginPath();
        c.arc(0,0,a,angle,angle+gap);
        c.arc(0,0,b,next+gap,next,true);
        paint(end ? "#ffc437" : "#ec3812");
      }
    }
    for (let i=0;i<24;i++) {
      const u=(i*.618+t*.34)%1;
      const a=i*2.4+t*.35;
      const r=(.22+.78*u*u)*radius;
      const x=cos(a)*r, y=sin(a)*r;
      if (Math.abs(x)<w*.72 && Math.abs(y)<h*.8) continue;
      const color=[ink,cream,end?orange:lemon][i%3];
      star(x,y,(14+hit*16+26*u)*sin(u*PI),color,t+i,i%2?4:7);
    }
    if (!end) {
      const u=(t-1.38)/.49;
      if (u>0 && u<1) {
        for (let i=0;i<4;i++) disk(0,0,radius*u*2-i*46,null,[ink,lilac,lemon,cream][i],49);
      }
    }
  }

  // Inserts are timed in beats from the cut. Match the artwork chosen in
  // the editor, including when a project is reordered or renamed.
  function jackpot(b) {
    field(ink);
    const radius=Math.hypot(w,h);
    for(let i=0;i<70;i++) {
      const angle=i*2.4+b*.18;
      const u=(i*.739+b*.55)%1;
      const r=radius*u*u;
      star(r*cos(angle),r*sin(angle),u*(19+i%6*8),[cream,lilac,lemon][i%3],angle+b);
    }
    const word=project.metric || project.title.toUpperCase();
    place(0,0,-.12+.06*sin(b*PI),1+hit*.12,()=>{
      c.font="380px Anton, Impact, sans-serif";
      const width=c.measureText(word).width;
      const scale=Math.min(w*1.48/width,1.06);
      c.transform(scale,0,-.17*scale,scale,0,0);
      for(let i=11;i>=0;i--) {
        const z=1+i*.26+exp(-b*6)*.6;
        c.save();
        c.scale(z,z);
        c.strokeStyle=[orange,lilac,cream][i%3];
        c.lineWidth=i?2:15;
        c.strokeText(word,0,0);
        c.fillStyle=i?ink:lemon;
        c.fillText(word,0,0);
        c.restore();
      }
    });
  }

  function consolePrint(b) {
    field("#06180e");
    const green="#8cff8b";
    const command=project.title.toLowerCase().replace(/\s+/g,"-");
    const size=Math.min(165,w*2.55/(command.length+3));
    const line=command.slice(0,Math.floor(b*command.length));
    const text="$ "+line;
    place(0,0,0,1+.02*b,()=>{
      c.textAlign="left";
      const x=-size*.305*(command.length+3);
      for(let j=-4;j<=4;j++) {
        const y=j*size*1.14;
        if (!j) continue;
        print(j%2?command:project.stack,x,y,size*.96,"#17492e","monospace");
      }
      for(const [dx,color] of [[-5,"#0067db"],[5,"#ee3a21"],[0,green]]) {
        print(text,x+dx,0,size,color,"monospace");
      }
      if(b<1 || b%1<.55) box(x+c.measureText(text).width+5,-size*.49,size*.51,size*.97,green);
    });
    // Displace individual scan lines of the live framebuffer.
    c.save();
    c.resetTransform();
    for(let j=0;j<9;j++) {
      const y=Math.floor((.5+.5*sin(j*13+Math.floor(b*18)))*canvas.height);
      const dy=Math.min(canvas.height-y,2+j*3);
      if(dy) c.drawImage(canvas,0,y,canvas.width,dy,Math.round(65*hit*cos(j)),y,canvas.width,dy);
    }
    c.fillStyle="#00120550";
    for(let y=0;y<canvas.height;y+=4) c.fillRect(0,y,canvas.width,2);
    c.restore();
  }

  function cylinder(b) {
    field(lilac);
    const words=project.title.toUpperCase().split(/\s+/);
    const radius=h*.91;
    const pitch=PI/8;
    const travel=b+1-exp(-b*5);
    place(0,0,-.12+.1*cos(b*PI),1.03,()=>{
      for(let i=-4;i<10;i++) {
        const a=(i-travel)*pitch;
        if(Math.abs(a)>PI/2) continue;
        const depth=cos(a);
        const word=words[(i+words.length*4)%words.length];
        const size=radius*pitch*1.1;
        c.font=size+"px Anton, Impact, sans-serif";
        const sx=(.55+.45*depth)*w*1.78/c.measureText(word).width;
        c.save();
        c.translate(0,sin(a)*radius);
        c.scale(sx,depth);
        c.fillStyle=Math.abs(a)<pitch*.5?cream:ink;
        c.fillText(word,0,0);
        c.restore();
      }
    });
  }

  function scribble(b) {
    field(cream);
    const word=project.title.toUpperCase();
    place(0,0,-.09+.02*b,1,()=>{
      for(let y=-h*1.5;y<h*1.5;y+=32) box(-2*w,y,4*w,1.8,"#8fb2ef");
      box(-w*.78,-2*h,3,4*h,orange);
      const size=Math.min(308,w*3.8/word.length);
      print(word,0,0,size,blue);
      const extent=Math.min(.84*w,c.measureText(word).width*.59);
      const coords=[];
      for(let i=0;i<=260*Math.min(1,b*.68);i++) {
        const a=i/260*turn*1.18-PI*.4;
        coords.push(extent*cos(a)*(1-i*.00026),size*.63*sin(a)+5*sin(9*a));
      }
      if(coords.length>2) path(coords,orange,10);
      if(b>1.5) {
        const x=extent*.72;
        for(let i=0;i<2;i++) {
          const y=size*.47+i*19;
          path([-x,y+18,-x+2*x*Math.min(1,Math.max(0,(b-1.5-i*.36)*2.8)),y],ink,9);
        }
      }
    });
  }

  function keyHits(b) {
    const col=Math.floor(b)-1;
    const scale=3.5+hit*.46;
    const a=-.21+.045*cos(t*PI);
    place(-col*159*scale*cos(a),-col*159*scale*sin(a),0,scale,keys);
  }

  function waves(b) {
    field(ink);
    const depth=54;
    for(let i=0;i<depth;i++) {
      const z=(i+b%1)/depth;
      const y=(z-.42)*h*1.55;
      const coords=[-w,h];
      for(let j=-100;j<=100;j++) {
        const x=j*.01;
        const phase=x*12-z*6+b*2;
        const amp=exp(-4*x*x)*(.51+hit*.17)*h;
        const wave=sin(phase)*cos(phase*.63+z*3)+sin(x*8+z*9-b*3)*.28;
        coords.push(x*w,y-amp*wave);
      }
      coords.push(w,h);
      path(coords,i%9 ? cream : orange,i%9 ? 1.7 : 4,ink);
    }
  }

  const inserts={stars:jackpot,terminal:consolePrint,type:cylinder,paper:scribble,keys:keyHits,sound:waves};
  const prints={terminal,type,sound,paper,keys,signal,stars,intro:tunnel,outro:tunnel};
  const render=Object.hasOwn(prints,project.art)?prints[project.art]:type;
  const insert=Object.hasOwn(inserts,project.art)?inserts[project.art]:cylinder;
  canvas.draw = (seconds,zoom=1,panX=0,panY=0,twist=0,boost=0,detail=null) => {
    const dpr=Math.min(devicePixelRatio, 2, 1450/canvas.clientWidth);
    const width=Math.round(canvas.clientWidth*dpr), height=Math.round(canvas.clientHeight*dpr);
    if (!width || !height) return;
    if (canvas.width!==width || canvas.height!==height) {
      canvas.width=width;
      canvas.height=height;
    }
    const unit=Math.min(width,height)/600*zoom;
    w=width/unit*.5+Math.abs(panX)+2;
    h=height/unit*.5+Math.abs(panY)+2;
    c.setTransform(unit,0,0,unit,width*.5+panX*unit,height*.5+panY*unit);
    c.lineCap="round";
    c.textAlign="center";
    c.textBaseline="middle";
    c.lineJoin="round";
    t=seconds;
    spin=twist;
    speed=boost;
    beat=t/beatLength;
    hit=exp(-(beat%1)*7);
    if (detail===null) render();
    else insert(detail);
  };
  return canvas;
}
