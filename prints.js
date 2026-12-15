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
  let t, beat, hit, w, h;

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
    for (let j=0; j<9; j++) {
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
    place(-26,0,t*3.5,1+hit*.065,()=>{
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
      for(let row=-3;row<=3;row++) {
        for(let col=-5;col<=5;col++) {
          const center = !row && Math.abs(col)<=1;
          const age = (beat-col+5)%3;
          const down = center ? exp(-age*6) : exp(-((beat+col*.57+row+20)%4)*7);
          const x=col*159+(row%2)*67, y=row*155+down*27;
          const face=center?[orange,lemon,lilac][col+1]:cream;
          box(x-76,y-73,152,161-down*27,center?face:"#928779",23,ink,6);
          box(x-75,y-74,150,133,face,21,ink,6);
          const k=center?["kh","zh","ng"][col+1]:String.fromCharCode(65+(row*11+col+52)%26);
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

  const prints={terminal,type,sound,paper,keys,signal};
  const render=Object.hasOwn(prints,project.art)?prints[project.art]:type;
  canvas.draw = (seconds,zoom=1,panX=0,panY=0) => {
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
    c.textAlign="center";
    c.textBaseline="middle";
    c.lineJoin="round";
    t=seconds;
    beat=t*2;
    hit=exp(-(beat%1)*7);
    render();
  };
  return canvas;
}
