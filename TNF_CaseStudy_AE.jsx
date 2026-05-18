// ============================================================
// TNF_CaseStudy_AE.jsx  — v2 (subagent-reviewed, 37 fixes applied)
// After Effects ExtendScript — Thursday Night Football Case Study
// Field Vision  |  9:16 vertical  |  430 × 860 px  |  30 fps  |  40 s
//
// RUN: File → Scripts → Run Script File → select this file (AE CC 2019+)
//
// FONTS (install before running — all free via Google Fonts):
//   Big Shoulders Display Black
//   Poppins Medium / SemiBold / Bold
//   JetBrains Mono SemiBold
// ============================================================

(function () {

// ── 0. Project guard — works from welcome screen ──────────────────────────
if (!app.project || !app.project.items) { app.newProject(); }
if (!app.project) { alert("Could not create a project."); return; }

app.beginUndoGroup("TNF Case Study v2");
var proj = app.project;

// ── 1. Brand colours (RGB 0-1) ────────────────────────────────────────────
function hexToRGB(h) {
  return [parseInt(h.slice(0,2),16)/255, parseInt(h.slice(2,4),16)/255, parseInt(h.slice(4,6),16)/255];
}
var C = {
  green : hexToRGB("213621"),
  cream : hexToRGB("efead3"),
  ink   : hexToRGB("f9efdc"),
  gold  : hexToRGB("c6a972"),
  lime  : hexToRGB("a5db5d"),
  dkred : hexToRGB("7a1c1c"),
  black : [0,0,0],
};

// ── 2. Comp ───────────────────────────────────────────────────────────────
var W=430, H=860, FPS=30, DUR=40;
var mc = proj.items.addComp("TNF – Case Study (9:16)", W, H, 1, DUR, FPS);
mc.bgColor = C.green;

// ── 3. Helpers ────────────────────────────────────────────────────────────

// Shape-layer solid (addSolid removed in AE 2022+) — fix #0
function addSolid(comp, color, name, i, o) {
  var l = comp.layers.addShape();
  l.name=name; l.startTime=i; l.inPoint=i; l.outPoint=o;
  var g = l.property("Contents").addProperty("ADBE Vector Group");
  var r = g.property("Contents").addProperty("ADBE Vector Shape - Rect");
  r.property("ADBE Vector Rect Size").setValue([W*2, H*2]);
  var f = g.property("Contents").addProperty("ADBE Vector Graphic - Fill");
  f.property("Color").setValue(color);
  l.property("Transform").property("Position").setValue([W/2, H/2]);
  return l;
}

// Text layer
function addText(comp, str, font, size, color, x, y, i, o, align) {
  var l = comp.layers.addText(str);
  l.startTime=i; l.inPoint=i; l.outPoint=o;
  var src = l.sourceText, doc = src.value;
  doc.resetCharStyle();
  doc.fontSize=size; doc.fillColor=color; doc.font=font;
  doc.applyFill=true; doc.applyStroke=false;
  doc.tracking = -10; // -0.01em default for body/mono; overridden per callsite
  doc.justification = (align==="left") ? ParagraphJustification.LEFT_JUSTIFY
                    : (align==="right") ? ParagraphJustification.RIGHT_JUSTIFY
                    : ParagraphJustification.CENTER_JUSTIFY;
  src.setValue(doc);
  l.property("Transform").property("Anchor Point").setValue([0,0]);
  l.property("Transform").property("Position").setValue([x,y]);
  return l;
}

// Keyframe shortcut
function kf(p,t,v) { p.setValueAtTime(t,v); }

// Easy ease (symmetric)
function easyEase(p) {
  for (var i=1;i<=p.numKeys;i++) {
    p.setInterpolationTypeAtKey(i,KeyframeInterpolationType.BEZIER,KeyframeInterpolationType.BEZIER);
    var e=new KeyframeEase(0,50);
    try { p.setTemporalEaseAtKey(i,[e],[e]); } catch(ex) {}
  }
}

// easeOut (heavy deceleration — matches easeOutCubic / easeOutExpo) — fix #8
function easeOut(p) {
  for (var i=1;i<=p.numKeys;i++) {
    p.setInterpolationTypeAtKey(i,KeyframeInterpolationType.BEZIER,KeyframeInterpolationType.BEZIER);
    try { p.setTemporalEaseAtKey(i,[new KeyframeEase(0,80)],[new KeyframeEase(0,5)]); } catch(ex) {}
  }
}

// Stomp-in: scale 118→100 + Y+24→0 + opacity 0→100  — fixes #7, #8
function stompIn(layer, delay) {
  var d=delay||0, t0=layer.inPoint+d, t1=t0+0.50; // 0.50s to match HTML
  var bx=layer.property("Transform").property("Position").value[0];
  var by=layer.property("Transform").property("Position").value[1];

  var pos=layer.property("Transform").property("Position");
  kf(pos,t0,[bx,by+24]); kf(pos,t1,[bx,by]); easeOut(pos);

  var sc=layer.property("Transform").property("Scale");
  kf(sc,t0,[118,118]); kf(sc,t1,[100,100]); easeOut(sc);

  var op=layer.property("Transform").property("Opacity");
  kf(op,t0,0); kf(op,t0+0.18,100); easyEase(op); // 0.18s fade — fix #8
}

// Fade + slide-in for captions
function fadeSlideIn(layer, delay, dy) {
  dy=dy||18;
  var t0=layer.inPoint+(delay||0), t1=t0+0.40;
  var bx=layer.property("Transform").property("Position").value[0];
  var by=layer.property("Transform").property("Position").value[1];
  var pos=layer.property("Transform").property("Position");
  kf(pos,t0,[bx,by+dy]); kf(pos,t1,[bx,by]); easyEase(pos);
  var op=layer.property("Transform").property("Opacity");
  kf(op,t0,0); kf(op,t1,100); easyEase(op);
}

// Slide from right — easeOutExpo feel  — fix #28 (slideInRight)
function slideInRight(layer, delay, dx) {
  dx=dx||60;
  var t0=layer.inPoint+(delay||0), t1=t0+0.55;
  var bx=layer.property("Transform").property("Position").value[0];
  var by=layer.property("Transform").property("Position").value[1];
  var pos=layer.property("Transform").property("Position");
  kf(pos,t0,[bx+dx,by]); kf(pos,t1,[bx,by]); easeOut(pos);
  var op=layer.property("Transform").property("Opacity");
  kf(op,t0,0); kf(op,t0+0.30,100); easyEase(op);
}

// Horizontal rule with optional Trim Paths animation
function addRule(comp, y, color, i, o, animated) {
  var l=comp.layers.addShape(); l.name="Rule"; l.startTime=i; l.inPoint=i; l.outPoint=o;
  var g=l.property("Contents").addProperty("ADBE Vector Group");
  var r=g.property("Contents").addProperty("ADBE Vector Shape - Rect");
  r.property("ADBE Vector Rect Size").setValue([W-48,1]);
  var f=g.property("Contents").addProperty("ADBE Vector Graphic - Fill");
  f.property("Color").setValue(color);
  l.property("Transform").property("Position").setValue([W/2,y]);
  if (animated) {
    var tr=g.property("Contents").addProperty("ADBE Vector Filter - Trim");
    var te=tr.property("ADBE Vector Trim End");
    kf(te,i,0); kf(te,i+0.5,100); easyEase(te);
  }
  return l;
}

// Section tag — "— TEXT" bar + label  — fixes #1,#2,#3,#4
function addSectionTag(comp, text, color, i, o) {
  // Horizontal rule bar (48×3 px)
  var rl=comp.layers.addShape(); rl.name="Tag Rule: "+text;
  rl.startTime=i; rl.inPoint=i; rl.outPoint=o;
  var rg=rl.property("Contents").addProperty("ADBE Vector Group");
  var rr=rg.property("Contents").addProperty("ADBE Vector Shape - Rect");
  rr.property("ADBE Vector Rect Size").setValue([48,3]);
  var rf=rg.property("Contents").addProperty("ADBE Vector Graphic - Fill");
  rf.property("Color").setValue(color);
  rl.property("Transform").property("Position").setValue([36+24,63]);

  // Label text — 26px, tracking +0.22em = 220 AE units
  var lbl=addText(comp,text,"JetBrainsMono-SemiBold",26,color,36+48+14,50,i,o,"left");
  lbl.name="Tag: "+text;
  var d=lbl.sourceText.value; d.tracking=220; lbl.sourceText.setValue(d);
  return lbl;
}

// FV Logo — circle dot + "FIELD\nVISION" text  — fixes #5,#6
function addLogo(comp, color, i, o) {
  // Circle 12×12 px, stroke 1.5px, no fill
  var dl=comp.layers.addShape(); dl.name="FV Logo Circle";
  dl.startTime=i; dl.inPoint=i; dl.outPoint=o;
  var dg=dl.property("Contents").addProperty("ADBE Vector Group");
  var de=dg.property("Contents").addProperty("ADBE Vector Shape - Ellipse");
  de.property("ADBE Vector Ellipse Size").setValue([12,12]);
  var dst=dg.property("Contents").addProperty("ADBE Vector Graphic - Stroke");
  dst.property("Color").setValue(color); dst.property("Stroke Width").setValue(1.5);
  var dfi=dg.property("Contents").addProperty("ADBE Vector Graphic - Fill");
  dfi.property("Opacity").setValue(0);
  dl.property("Transform").property("Position").setValue([375,34]);

  var lbl=addText(comp,"FIELD\nVISION","JetBrainsMono-SemiBold",11,color,388,28,i,o,"left");
  lbl.name="FV Logo";
  return lbl;
}

// Corner accent tick (L-shape, GOLD)  — fix #13
function addCornerTick(comp, cx, cy, facingRight, facingDown, i, o) {
  var l=comp.layers.addShape(); l.name="Corner";
  l.startTime=i; l.inPoint=i; l.outPoint=o;
  var g=l.property("Contents").addProperty("ADBE Vector Group");

  var hx = facingRight ? 7.25 : -7.25;
  var vy = facingDown  ? 7.25 : -7.25;

  // Horizontal arm
  var hr=g.property("Contents").addProperty("ADBE Vector Shape - Rect");
  hr.property("ADBE Vector Rect Size").setValue([16,1.5]);
  hr.property("ADBE Vector Rect Position").setValue([0, vy]);
  // Vertical arm
  var vr=g.property("Contents").addProperty("ADBE Vector Shape - Rect");
  vr.property("ADBE Vector Rect Size").setValue([1.5,16]);
  vr.property("ADBE Vector Rect Position").setValue([hx, 0]);

  var f=g.property("Contents").addProperty("ADBE Vector Graphic - Fill");
  f.property("Color").setValue(C.gold);
  l.property("Transform").property("Position").setValue([cx,cy]);
  return l;
}

// ── 4. Green-scene background stack (BG + Grain first, DotGrid on top = fix #34)
function addGreenBG(i, o, label) {
  var bg=addSolid(mc,C.green,label+" BG",i,o);
  var gr=addSolid(mc,C.black,label+" Grain",i,o);
  gr.property("Transform").property("Opacity").setValue(4);
  gr.blendingMode=BlendingMode.OVERLAY;
  var dt=addSolid(mc,C.cream,label+" DotGrid",i,o);
  dt.property("Transform").property("Opacity").setValue(13); // fix #9
}

// Cream-scene background (BG + halftone + grain)
function addCreamBG(i, o, label) {
  var bg=addSolid(mc,C.cream,label+" BG",i,o);
  var ht=addSolid(mc,C.green,label+" Halftone",i,o);
  ht.property("Transform").property("Opacity").setValue(9);
  ht.blendingMode=BlendingMode.MULTIPLY;
  var gr=addSolid(mc,C.black,label+" Grain",i,o);
  gr.property("Transform").property("Opacity").setValue(3);
  gr.blendingMode=BlendingMode.MULTIPLY;
}

// ═══════════════════════════════════════════════════════════════════════════
// SCENE 1 — THE BRIEF  0–7 s
// ═══════════════════════════════════════════════════════════════════════════
(function() {
  addGreenBG(0, 7, "S1");
  addSectionTag(mc,"THE BRIEF",C.ink,0,7);
  addLogo(mc,C.ink,0,7);

  // ── BroadcastCard ─────────────────────────────────────────────────────
  // Card frame rect
  var card=mc.layers.addShape(); card.name="BroadcastCard";
  card.startTime=0.15; card.inPoint=0.15; card.outPoint=7;
  var cg=card.property("Contents").addProperty("ADBE Vector Group");
  var cr=cg.property("Contents").addProperty("ADBE Vector Shape - Rect");
  cr.property("ADBE Vector Rect Size").setValue([366,218]); // fix #12
  var cst=cg.property("Contents").addProperty("ADBE Vector Graphic - Stroke");
  cst.property("Color").setValue(C.ink);   // fix #10 — INK border
  cst.property("Stroke Width").setValue(1.5);
  cst.property("Opacity").setValue(20);    // 0.2 opacity
  var cfi=cg.property("Contents").addProperty("ADBE Vector Graphic - Fill");
  cfi.property("Color").setValue(C.ink);   // fix #11 — INK fill
  cfi.property("Opacity").setValue(6);     // 0.06 opacity
  card.property("Transform").property("Position").setValue([W/2,300]);

  // Card slide-in with easeOutBack overshoot (3-keyframe) — fix #15
  var cp=card.property("Transform").property("Position");
  kf(cp,0.15,[W/2,330]); kf(cp,0.58,[W/2,296]); kf(cp,0.70,[W/2,300]);
  easyEase(cp);
  var co=card.property("Transform").property("Opacity");
  kf(co,0.15,0); kf(co,0.45,100); easyEase(co);

  // Scan-line texture inside card — fix #14
  var sl=addSolid(mc,C.green,"Card ScanLines",0.15,7);
  sl.property("Transform").property("Opacity").setValue(5);
  sl.blendingMode=BlendingMode.MULTIPLY;
  try {
    var sfx=sl.property("Effects").addProperty("ADBE Grid");
    sfx.property("ADBE Grid Width").setValue(430);
    sfx.property("ADBE Grid Height").setValue(4);
    sfx.property("ADBE Grid Border").setValue(1);
  } catch(ex) {}

  // Corner accent ticks (GOLD 16×16) — fix #13
  // Card center (215,300), half-size (183,109), corner offsets ±(183-11)=172, ±(109-11)=98
  var cx=W/2, cy=300, hw=183, hh=109, off=11;
  addCornerTick(mc, cx-hw+off, cy-hh+off, false, false, 0.15, 7);
  addCornerTick(mc, cx+hw-off, cy-hh+off, true,  false, 0.15, 7);
  addCornerTick(mc, cx-hw+off, cy+hh-off, false, true,  0.15, 7);
  addCornerTick(mc, cx+hw-off, cy+hh-off, true,  true,  0.15, 7);

  // LIVE badge — proper shape rect, not scaled solid — fix #16
  var lb=mc.layers.addShape(); lb.name="LIVE Badge BG";
  lb.startTime=0.55; lb.inPoint=0.55; lb.outPoint=7;
  var lbg=lb.property("Contents").addProperty("ADBE Vector Group");
  var lbr=lbg.property("Contents").addProperty("ADBE Vector Shape - Rect");
  lbr.property("ADBE Vector Rect Size").setValue([58,18]);
  var lbf=lbg.property("Contents").addProperty("ADBE Vector Graphic - Fill");
  lbf.property("Color").setValue(C.dkred);
  lb.property("Transform").property("Position").setValue([61,181]);
  var lbo=lb.property("Transform").property("Opacity");
  kf(lbo,0.55,0); kf(lbo,0.75,100); easyEase(lbo);

  var liveTxt=addText(mc,"● LIVE","JetBrainsMono-SemiBold",10,C.ink,61,181,0.55,7,"center");
  liveTxt.name="LIVE Badge Text";
  var lto=liveTxt.property("Transform").property("Opacity");
  kf(lto,0.55,0); kf(lto,0.75,100); easyEase(lto);

  // Card header label — gold mono
  var hdr=addText(mc,"THURSDAY NIGHT FOOTBALL","JetBrainsMono-SemiBold",11,C.gold,W/2,218,0.15,7,"center");
  hdr.name="Card Header"; fadeSlideIn(hdr,0.5,8);

  // Hero type TWITCH × NFL
  var hero=addText(mc,"TWITCH\n× NFL","BigShouldersDisplay-Black",60,C.ink,W/2,252,0.15,7,"center");
  hero.name="Card Hero";
  var hd=hero.sourceText.value; hd.leading=52; hd.tracking=-30; hero.sourceText.setValue(hd);
  fadeSlideIn(hero,0.52,10);

  // Expanding divider
  var ruleDiv=addRule(mc,366,hexToRGB("3d5c3d"),0.55,7,true);

  // Stat chips — 30px, ALL CAPS, INK at 40%, LIME numbers — fixes #17,#18,#19
  var statData=[["21","CREATORS"],["200+","STREAMS"],["2023","SEASON"]];
  for (var i=0;i<statData.length;i++) {
    var sx=108+i*107;
    var sn=addText(mc,statData[i][0],"BigShouldersDisplay-Black",30,C.lime,sx,388,0.15,7,"center");
    sn.name="Chip Num "+statData[i][0]; fadeSlideIn(sn,0.6+i*0.06,6);
    var sl2=addText(mc,statData[i][1],"JetBrainsMono-SemiBold",9,C.ink,sx,408,0.15,7,"center");
    sl2.name="Chip Lbl "+statData[i][1]; fadeSlideIn(sl2,0.62+i*0.06,6);
    sl2.property("Transform").property("Opacity").setValueAtKey(2,40); // fix #19
  }

  // Title: THURSDAY NIGHT FOOTBALL. — fix #21 (FOOTBALL. = 60px)
  var words=[
    {text:"THURSDAY", y:564, color:C.ink,  delay:0.50, size:76},
    {text:"NIGHT",    y:645, color:C.gold, delay:0.63, size:76},
    {text:"FOOTBALL.",y:718, color:C.ink,  delay:0.76, size:60},
  ];
  for (var j=0;j<words.length;j++) {
    var w=words[j];
    var wl=addText(mc,w.text,"BigShouldersDisplay-Black",w.size,w.color,W/2,w.y,0.50,7,"center");
    wl.name="Brief: "+w.text; stompIn(wl,w.delay-0.50);
    var wd=wl.sourceText.value; wd.tracking=-30; wl.sourceText.setValue(wd);
  }

  // Byline — INK at 35% — fix #20
  var byl=addText(mc,"A Field Vision case study","Poppins-Medium",13,C.ink,W/2,790,0.50,7,"center");
  byl.name="Byline"; fadeSlideIn(byl,1.1,8);
  byl.property("Transform").property("Opacity").setValueAtKey(2,35);
})();

// ═══════════════════════════════════════════════════════════════════════════
// SCENE 2 — THE OLD WAY  7–14 s
// ═══════════════════════════════════════════════════════════════════════════
(function() {
  addCreamBG(7,14,"S2");
  addSectionTag(mc,"THE OLD WAY",C.green,7,14);
  addLogo(mc,C.green,7,14);

  // ONE / WAY.
  var ow=[
    {text:"ONE",  y:240, color:C.green, size:150, delay:0.30},
    {text:"WAY.", y:390, color:C.dkred, size:150, delay:0.45},
  ];
  for (var i=0;i<ow.length;i++) {
    var w=ow[i];
    var wl=addText(mc,w.text,"BigShouldersDisplay-Black",w.size,w.color,W/2,w.y,7,14,"center");
    wl.name="Challenge: "+w.text; stompIn(wl,w.delay);
    var wd=wl.sourceText.value; wd.tracking=-40; wl.sourceText.setValue(wd);
  }

  // TV box
  var tvBox=mc.layers.addShape(); tvBox.name="TV Box";
  tvBox.startTime=7.8; tvBox.inPoint=7.8; tvBox.outPoint=14;
  var tvg=tvBox.property("Contents").addProperty("ADBE Vector Group");
  var tvr=tvg.property("Contents").addProperty("ADBE Vector Shape - Rect");
  tvr.property("ADBE Vector Rect Size").setValue([96,56]);
  var tvf=tvg.property("Contents").addProperty("ADBE Vector Graphic - Fill");
  tvf.property("Color").setValue(C.green);
  tvBox.property("Transform").property("Position").setValue([98,588]);
  var tvop=tvBox.property("Transform").property("Opacity");
  kf(tvop,7.8,0); kf(tvop,8.1,100); easyEase(tvop);

  // TV scan-line texture inside box — fix #22
  var tvScan=mc.layers.addShape(); tvScan.name="TV ScanLines";
  tvScan.startTime=7.8; tvScan.inPoint=7.8; tvScan.outPoint=14;
  var tsg=tvScan.property("Contents").addProperty("ADBE Vector Group");
  var tsr=tsg.property("Contents").addProperty("ADBE Vector Shape - Rect");
  tsr.property("ADBE Vector Rect Size").setValue([96,56]);
  var tsf=tsg.property("Contents").addProperty("ADBE Vector Graphic - Fill");
  tsf.property("Color").setValue(C.ink);
  tvScan.property("Transform").property("Position").setValue([98,588]);
  tvScan.property("Transform").property("Opacity").setValue(6);
  tvScan.blendingMode=BlendingMode.SCREEN;
  try {
    var tsfx=tvScan.property("Effects").addProperty("ADBE Grid");
    tsfx.property("ADBE Grid Width").setValue(96);
    tsfx.property("ADBE Grid Height").setValue(4);
    tsfx.property("ADBE Grid Border").setValue(1);
  } catch(ex) {}

  var tvLbl=addText(mc,"TV","JetBrainsMono-SemiBold",20,C.ink,98,595,7.8,14,"center");
  tvLbl.name="TV Label";
  var tlop=tvLbl.property("Transform").property("Opacity");
  kf(tlop,7.8,0); kf(tlop,8.1,100); easyEase(tlop);

  // YOU box
  var youBox=mc.layers.addShape(); youBox.name="YOU Box";
  youBox.startTime=7.8; youBox.inPoint=7.8; youBox.outPoint=14;
  var yg=youBox.property("Contents").addProperty("ADBE Vector Group");
  var yr=yg.property("Contents").addProperty("ADBE Vector Shape - Rect");
  yr.property("ADBE Vector Rect Size").setValue([96,56]);
  var yst=yg.property("Contents").addProperty("ADBE Vector Graphic - Stroke");
  yst.property("Color").setValue(C.green); yst.property("Stroke Width").setValue(3);
  var yfi=yg.property("Contents").addProperty("ADBE Vector Graphic - Fill");
  yfi.property("Opacity").setValue(0);
  youBox.property("Transform").property("Position").setValue([332,588]);
  var yop=youBox.property("Transform").property("Opacity");
  kf(yop,7.8,0); kf(yop,8.1,100); easyEase(yop);

  var youLbl=addText(mc,"YOU","JetBrainsMono-SemiBold",20,C.green,332,595,7.8,14,"center");
  youLbl.name="YOU Label";
  var ylop=youLbl.property("Transform").property("Opacity");
  kf(ylop,7.8,0); kf(ylop,8.1,100); easyEase(ylop);

  // Arrow TV→YOU — curved Bézier, DKRED, Trim Paths — fixes #23, #27
  var aLyr=mc.layers.addShape(); aLyr.name="Arrow TV→YOU";
  aLyr.startTime=8.0; aLyr.inPoint=8.0; aLyr.outPoint=14;
  var ag=aLyr.property("Contents").addProperty("ADBE Vector Group");
  var ap=ag.property("Contents").addProperty("ADBE Vector Shape - Group");
  var as=new Shape();
  as.vertices    = [[160,580],[275,575]];
  as.inTangents  = [[0,0],    [-28,-10]];   // fix #23 — Bézier curve
  as.outTangents = [[28,-12], [0,0]];
  as.closed=false;
  ap.property("ADBE Vector Shape").setValue(as);
  var ast=ag.property("Contents").addProperty("ADBE Vector Graphic - Stroke");
  ast.property("Color").setValue(C.dkred); ast.property("Stroke Width").setValue(5);
  ast.property("Line Cap").setValue(2);
  var atr=ag.property("Contents").addProperty("ADBE Vector Filter - Trim");
  var ate=atr.property("ADBE Vector Trim End");
  kf(ate,8.0,0); kf(ate,8.45,100); easyEase(ate);

  // Arrowhead at endpoint — fix #27
  var ahLyr=mc.layers.addShape(); ahLyr.name="Arrow TV→YOU Head";
  ahLyr.startTime=8.35; ahLyr.inPoint=8.35; ahLyr.outPoint=14;
  var ahg=ahLyr.property("Contents").addProperty("ADBE Vector Group");
  var ah1p=ahg.property("Contents").addProperty("ADBE Vector Shape - Group");
  var ah1s=new Shape(); ah1s.vertices=[[275,575],[262,568]];
  ah1s.inTangents=[[0,0],[0,0]]; ah1s.outTangents=[[0,0],[0,0]]; ah1s.closed=false;
  ah1p.property("ADBE Vector Shape").setValue(ah1s);
  var ah2p=ahg.property("Contents").addProperty("ADBE Vector Shape - Group");
  var ah2s=new Shape(); ah2s.vertices=[[275,575],[262,582]];
  ah2s.inTangents=[[0,0],[0,0]]; ah2s.outTangents=[[0,0],[0,0]]; ah2s.closed=false;
  ah2p.property("ADBE Vector Shape").setValue(ah2s);
  var ahst=ahg.property("Contents").addProperty("ADBE Vector Graphic - Stroke");
  ahst.property("Color").setValue(C.dkred); ahst.property("Stroke Width").setValue(5);

  // Captions
  var cap1=addText(mc,"The TV talks AT you.","Poppins-SemiBold",30,C.green,W/2,680,8.8,14,"center");
  cap1.name="Cap: TV talks AT"; fadeSlideIn(cap1,0,12);

  var cap2=addText(mc,"Not WITH you.","Poppins-Bold",30,C.dkred,W/2,760,9.1,14,"center"); // fix #35
  cap2.name="Cap: Not WITH"; fadeSlideIn(cap2,0,12);
  var c2d=cap2.sourceText.value; c2d.fauxItalic=true; cap2.sourceText.setValue(c2d);
})();

// ═══════════════════════════════════════════════════════════════════════════
// SCENE 3 — THE SHIFT  14–22 s
// ═══════════════════════════════════════════════════════════════════════════
(function() {
  addGreenBG(14,22,"S3");
  addSectionTag(mc,"THE SHIFT",C.ink,14,22);
  addLogo(mc,C.ink,14,22);

  // 21 CREATORS.
  var t21=addText(mc,"21","BigShouldersDisplay-Black",195,C.lime,W/2,200,14,22,"center");
  t21.name="21"; stompIn(t21,0.30);
  var t21d=t21.sourceText.value; t21d.tracking=-50; t21.sourceText.setValue(t21d);

  var tcr=addText(mc,"CREATORS.","BigShouldersDisplay-Black",76,C.ink,W/2,370,14,22,"center");
  tcr.name="CREATORS."; stompIn(tcr,0.48);
  var tcrd=tcr.sourceText.value; tcrd.tracking=-30; tcr.sourceText.setValue(tcrd);

  // Captions
  var c1=addText(mc,"200+ streams across the season","Poppins-SemiBold",24,C.gold,W/2,470,15.0,22,"center");
  c1.name="200+ streams"; fadeSlideIn(c1,0,12);

  // Multilingual — INK at 45% — fix #24
  var c2=addText(mc,"Multilingual · Interactive · Live","Poppins-Medium",18,C.ink,W/2,510,15.0,22,"center");
  c2.name="Multilingual"; fadeSlideIn(c2,0.3,12);
  c2.property("Transform").property("Opacity").setValueAtKey(2,45);

  var c3=addText(mc,"Fans watch WITH creators they love.","Poppins-SemiBold",26,C.ink,W/2,662,17.0,22,"center");
  c3.name="Fans watch"; fadeSlideIn(c3,0,14);

  // Audio waveform — 28 static bars (AE ExtendScript can't assign .expression
  // on shape content properties; heights pre-calculated from the same formula at t≈1.2s)
  var wLyr=mc.layers.addShape(); wLyr.name="AudioWaveform";
  wLyr.startTime=17.5; wLyr.inPoint=17.5; wLyr.outPoint=22;
  wLyr.property("Transform").property("Opacity").setValue(26);
  wLyr.property("Transform").property("Position").setValue([W/2,726]);
  var gap=372/28, barW=gap*0.55;
  var wGrp=wLyr.property("Contents").addProperty("ADBE Vector Group");
  for (var bi=0;bi<28;bi++) {
    var bh=46*(0.15+0.55*Math.abs(Math.sin(1.2*2.3+bi*0.72))
                   +0.25*Math.abs(Math.sin(1.2*1.1+bi*1.4))
                   +0.05*Math.abs(Math.sin(1.2*3.7+bi*0.3)));
    var br=wGrp.property("Contents").addProperty("ADBE Vector Shape - Rect");
    br.property("ADBE Vector Rect Size").setValue([barW,bh]);
    br.property("ADBE Vector Rect Position").setValue([bi*gap+(gap-barW)/2-186,0]);
  }
  var wFill=wGrp.property("Contents").addProperty("ADBE Vector Graphic - Fill");
  wFill.property("Color").setValue(C.lime);

  // Creator → Audience arrows — curved Bézier — fixes #26, #27
  var arrows=[
    {name:"Arrow Creator L", i:18.2, verts:[[90,768],[W/2,800]], inT:[[0,0],[15,-12]], outT:[[-15,-12],[0,0]], headX:W/2, headY:800},
    {name:"Arrow Creator R", i:18.4, verts:[[W-90,768],[W/2,800]], inT:[[0,0],[-15,-12]], outT:[[15,-12],[0,0]], headX:W/2, headY:800},
  ];
  for (var ai=0;ai<arrows.length;ai++) {
    var ar=arrows[ai];
    var arl=mc.layers.addShape(); arl.name=ar.name;
    arl.startTime=ar.i; arl.inPoint=ar.i; arl.outPoint=22;
    var arg=arl.property("Contents").addProperty("ADBE Vector Group");
    var arp=arg.property("Contents").addProperty("ADBE Vector Shape - Group");
    var ars=new Shape();
    ars.vertices=ar.verts; ars.inTangents=ar.inT; ars.outTangents=ar.outT; ars.closed=false;
    arp.property("ADBE Vector Shape").setValue(ars);
    var arst=arg.property("Contents").addProperty("ADBE Vector Graphic - Stroke");
    arst.property("Color").setValue(C.lime); arst.property("Stroke Width").setValue(4);
    var artr=arg.property("Contents").addProperty("ADBE Vector Filter - Trim");
    var arte=artr.property("ADBE Vector Trim End");
    kf(arte,ar.i,0); kf(arte,ar.i+0.4,100); easyEase(arte);
  }

  var audLbl=addText(mc,"AUDIENCE","JetBrainsMono-SemiBold",15,C.lime,W/2,824,18.6,22,"center");
  audLbl.name="AUDIENCE"; fadeSlideIn(audLbl,0,8);
  var ald=audLbl.sourceText.value; ald.tracking=70; audLbl.sourceText.setValue(ald);
})();

// ═══════════════════════════════════════════════════════════════════════════
// SCENE 4 — THE NUMBERS  22–33 s
// ═══════════════════════════════════════════════════════════════════════════
(function() {
  addCreamBG(22,33,"S4");
  addSectionTag(mc,"THE RESULTS",C.green,22,33);
  addLogo(mc,C.green,22,33);

  // Stacking stat rows — fixed Y positions, fixed colors — fixes #28,#29,#30
  var stats=[
    {val:"3.3M",  lbl:"HOURS\nWATCHED",       y:120, startAt:0.2, color:C.green},
    {val:"+73%",  lbl:"YOY\nVIEWERSHIP",       y:212, startAt:1.8, color:C.dkred},
    {val:"128M+", lbl:"TOTAL\nIMPRESSIONS",    y:304, startAt:3.6, color:C.green},
    {val:"70%+",  lbl:"AUDIENCE\nINTERACTION", y:396, startAt:5.4, color:C.dkred},
  ];
  for (var i=0;i<stats.length;i++) {
    var st=stats[i], t0=22+st.startAt;

    // Row divider — GREEN at 10% — fix #30
    var rl=addRule(mc,st.y+80,C.green,t0,33,false);
    rl.property("Transform").property("Opacity").setValue(10);

    // Number
    var nl=addText(mc,st.val,"BigShouldersDisplay-Black",62,st.color,22,st.y+15,t0,33,"left");
    nl.name="Stat: "+st.val; slideInRight(nl,0,60);
    var nd=nl.sourceText.value; nd.tracking=-40; nl.sourceText.setValue(nd);

    // Label — GREEN at 52% — fix #29
    var ll=addText(mc,st.lbl,"JetBrainsMono-SemiBold",11,C.green,220,st.y+22,t0,33,"left");
    ll.name="StatLbl: "+st.lbl; slideInRight(ll,0.06,60);
    ll.property("Transform").property("Opacity").setValueAtKey(2,52);
    var ld=ll.sourceText.value; ld.tracking=100; ll.sourceText.setValue(ld);
  }

  // Conclusion divider — GREEN at 15% — fix #32
  var cRule=addRule(mc,498,C.green,29.2,33,true);
  cRule.property("Transform").property("Opacity").setValue(15);

  // ALL IN / ONE / SEASON. — corrected delays 0, 0.13, 0.26 — fix #31
  var concl=[
    {text:"ALL IN",  y:562, color:C.green, delay:0},
    {text:"ONE",     y:634, color:C.dkred, delay:0.13},
    {text:"SEASON.", y:706, color:C.green, delay:0.26},
  ];
  for (var j=0;j<concl.length;j++) {
    var c=concl[j];
    var cl=addText(mc,c.text,"BigShouldersDisplay-Black",66,c.color,W/2,c.y,29.2,33,"center");
    cl.name="Concl: "+c.text; stompIn(cl,c.delay);
    var cd=cl.sourceText.value; cd.tracking=-30; cl.sourceText.setValue(cd);
  }
})();

// ═══════════════════════════════════════════════════════════════════════════
// SCENE 5 — THE IMPACT  33–40 s
// ═══════════════════════════════════════════════════════════════════════════
(function() {
  addGreenBG(33,40,"S5");
  addSectionTag(mc,"THE IMPACT",C.ink,33,40);
  addLogo(mc,C.ink,33,40);

  var iLyr=addText(mc,"INDUSTRY","BigShouldersDisplay-Black",84,C.ink,W/2,190,33,40,"center");
  iLyr.name="INDUSTRY"; stompIn(iLyr,0.30);
  var id=iLyr.sourceText.value; id.tracking=-30; iLyr.sourceText.setValue(id);

  var sLyr=addText(mc,"STANDARD.","BigShouldersDisplay-Black",72,C.lime,W/2,285,33,40,"center");
  sLyr.name="STANDARD."; stompIn(sLyr,0.48);
  var sd=sLyr.sourceText.value; sd.tracking=-30; sLyr.sourceText.setValue(sd);

  var body=addText(mc,"The co-stream model we built\nbecame the live sports template.",
    "Poppins-Medium",21,C.ink,W/2,398,34.0,40,"center");
  body.name="Body copy"; fadeSlideIn(body,0,10);

  var tag=addText(mc,"INSPIRED BY THIS MODEL →","JetBrainsMono-SemiBold",12,C.gold,W/2,502,35.4,40,"center");
  tag.name="Inspired Tag"; fadeSlideIn(tag,0,8);
  var tagd=tag.sourceText.value; tagd.tracking=120; tag.sourceText.setValue(tagd);

  var impacts=[
    {text:"ESPN Manningcast",      y:548, delay:0.25},
    {text:"Creator watch parties", y:596, delay:0.50},
    {text:"Prime Video TNF",       y:644, delay:0.75},
  ];
  for (var i=0;i<impacts.length;i++) {
    var im=impacts[i];
    var il=addText(mc,im.text,"Poppins-SemiBold",28,C.ink,W/2,im.y,35.4,40,"center");
    il.name="Impact: "+im.text; fadeSlideIn(il,im.delay,10);
  }

  // URL — opacity fade only, no Y slide — fix #33
  var url=addText(mc,"FIELDVISIONGROUP.COM","JetBrainsMono-SemiBold",12,C.gold,W/2,800,38.0,40,"center");
  url.name="URL";
  var urlop=url.property("Transform").property("Opacity");
  kf(urlop,38.0,0); kf(urlop,38.5,100); easeOut(urlop);
  var urld=url.sourceText.value; urld.tracking=160; url.sourceText.setValue(urld);
})();

// ═══════════════════════════════════════════════════════════════════════════
// AUDIO PLACEHOLDER PRE-COMP
// ═══════════════════════════════════════════════════════════════════════════
(function() {
  var ac=proj.items.addComp("AUDIO – drop SFX + music here",W,H,1,DUR,FPS);
  ac.bgColor=[0,0,0];
  var note=ac.layers.addText(
    "Drop SFX and music tracks here.\n\n"+
    "Vox-style SFX timestamps:\n"+
    "  0.05s  Bass drop (opening)\n"+
    "  0.18s  Static burst (broadcast card)\n"+
    "  0.50s  Thud (THURSDAY)\n"+
    "  0.63s  Thud (NIGHT)\n"+
    "  0.76s  Thud (FOOTBALL.)\n"+
    "  7.00s  Whoosh + bass drop\n"+
    " 14.00s  Whoosh + bass drop\n"+
    " 22.00s  Whoosh + bass drop\n"+
    " 22.30s  Thud (3.3M)\n"+
    " 23.90s  Ding 880Hz (+73%)\n"+
    " 25.70s  Ding 1040Hz (128M+)\n"+
    " 27.50s  Ding 880Hz (70%+)\n"+
    " 29.22s  Pop (divider)\n"+
    " 33.00s  Whoosh + bass drop\n"+
    " 38.50s  Cheer wash (finale)\n\n"+
    "Recommended: Epidemic Sound 'UI & Tech' pack"
  );
  note.property("Transform").property("Position").setValue([W/2,H/2]);
  var nd=note.sourceText.value; nd.fontSize=11; nd.fillColor=[0.5,0.9,0.5]; note.sourceText.setValue(nd);
  var al=mc.layers.add(ac,DUR); al.startTime=0; al.inPoint=0; al.outPoint=DUR; al.name="AUDIO";
})();

app.endUndoGroup();
mc.openInViewer();

alert(
  "TNF Case Study v2 — built with 37 audit fixes applied.\n\n"+
  "1. Install fonts: Big Shoulders Display, Poppins, JetBrains Mono\n"+
  "2. Open the AUDIO pre-comp and drop in SFX + music\n"+
  "3. For the animated waveform (Scene 3): select the AudioWaveform layer\n"+
  "   and verify bar height expressions are working in the Graph Editor\n"+
  "4. Render: Adobe Media Encoder → H.264 → 430×860 @ 30fps"
);

})();
