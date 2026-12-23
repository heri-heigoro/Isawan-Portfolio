/* Distinct conceptual silhouettes for the ten portfolio discoveries. */
function drawPerspectiveShape(c,id) {
  const disk=(x,y,r)=>{c.beginPath();c.arc(x,y,r,0,Math.PI*2);c.fill();};
  const polygon=points=>{c.beginPath();c.moveTo(...points[0]);for(const point of points.slice(1))c.lineTo(...point);c.closePath();c.fill();};
  const stroke=(points,width)=>{c.lineWidth=width;c.lineCap='round';c.lineJoin='round';c.beginPath();c.moveTo(...points[0]);for(const point of points.slice(1))c.lineTo(...point);c.stroke();};
    if (id === 'yacht') {
      polygon([[126,190],[475,190],[415,255],[193,255]]);
      polygon([[218,182],[249,123],[348,123],[390,182]]);
      c.fillRect(275,98,58,17);
      stroke([[110,277],[165,287],[220,277],[275,287],[330,277],[385,287],[440,277],[490,286]],8);
      c.globalCompositeOperation='destination-out';
      polygon([[263,138],[338,138],[361,169],[247,169]]);
    } else if (id === '147') {
      // A game controller: readable at a glance, with cut-out controls.
      c.beginPath();c.moveTo(195,90);c.bezierCurveTo(150,87,140,127,122,211);c.bezierCurveTo(111,267,152,280,187,243);c.lineTo(224,208);c.lineTo(376,208);c.lineTo(413,243);c.bezierCurveTo(448,280,489,267,478,211);c.bezierCurveTo(460,127,450,87,405,90);c.quadraticCurveTo(300,116,195,90);c.fill();
      c.globalCompositeOperation='destination-out';c.fillRect(188,132,17,62);c.fillRect(166,154,62,17);
      for(const [x,y] of [[397,142],[420,164],[374,164],[397,186]]){c.beginPath();c.arc(x,y,9,0,Math.PI*2);c.fill();}
      for(const x of [268,332]){c.beginPath();c.arc(x,180,15,0,Math.PI*2);c.fill();}
    } else if (id === 'diage') {
      // Headphones: a bold arch and two unmistakable ear cups.
      c.lineWidth=30;c.lineCap='round';c.beginPath();c.arc(300,152,108,Math.PI,Math.PI*2);c.stroke();
      c.fillRect(177,148,30,75);c.fillRect(393,148,30,75);
      for(const x of [196,368]){c.beginPath();c.roundRect(x,149,36,109,16);c.fill();}
    } else if(id === 'invisible') {
      // A playful ghost silhouette, representing the animation project.
      c.beginPath();c.moveTo(210,270);c.lineTo(210,137);c.bezierCurveTo(210,15,390,15,390,137);c.lineTo(390,270);c.lineTo(360,247);c.lineTo(330,275);c.lineTo(300,247);c.lineTo(270,275);c.lineTo(240,247);c.closePath();c.fill();
      c.globalCompositeOperation='destination-out';
      for(const x of [271,329]){c.beginPath();c.ellipse(x,137,13,20,0,0,Math.PI*2);c.fill();}
      c.beginPath();c.ellipse(300,193,12,16,0,0,Math.PI*2);c.fill();
    } else if(id==='rebirth') {
    disk(300,63,26);stroke([[300,108],[300,190]],42);
    stroke([[287,120],[245,143],[200,92]],22);stroke([[313,120],[355,143],[400,92]],22);
    stroke([[290,187],[263,250],[234,275]],24);stroke([[310,187],[337,250],[366,275]],24);
  } else if(id==='foreverMiles') {
    polygon([[180,145],[207,70],[393,70],[420,145],[438,164],[438,249],[162,249],[162,164]]);
    c.fillRect(179,235,43,43);c.fillRect(378,235,43,43);
    c.globalCompositeOperation='destination-out';polygon([[224,88],[376,88],[395,141],[205,141]]);
    c.beginPath();c.roundRect(181,164,54,24,8);c.fill();c.beginPath();c.roundRect(365,164,54,24,8);c.fill();c.fillRect(252,208,96,12);
  } else if(id==='templeBoy') {
    c.fillRect(199,196,202,75);c.fillRect(173,269,254,17);
    polygon([[160,197],[245,133],[355,133],[440,197]]);
    polygon([[197,139],[267,88],[333,88],[403,139]]);
    polygon([[235,94],[300,31],[365,94]]);stroke([[300,30],[300,13]],8);
    c.globalCompositeOperation='destination-out';c.beginPath();c.roundRect(280,218,40,68,18);c.fill();c.fillRect(218,218,25,25);c.fillRect(357,218,25,25);
  } else if(id==='hotWings') {
    c.beginPath();c.moveTo(299,23);c.bezierCurveTo(332,96,400,96,396,185);c.bezierCurveTo(393,310,204,310,204,190);c.bezierCurveTo(204,133,239,113,241,81);c.quadraticCurveTo(252,118,271,130);c.quadraticCurveTo(299,90,299,23);c.fill();
    c.globalCompositeOperation='destination-out';c.beginPath();c.moveTo(300,145);c.bezierCurveTo(300,188,344,189,337,232);c.bezierCurveTo(329,284,256,274,264,226);c.quadraticCurveTo(272,185,300,145);c.fill();
  } else if(id==='spookyGranny') {
    polygon([[165,149],[300,39],[435,149],[408,149],[408,274],[192,274],[192,149]]);c.fillRect(358,59,28,75);
    c.globalCompositeOperation='destination-out';for(const x of [228,336]){polygon([[x,159],[x+36,147],[x+36,190],[x,190]]);}c.beginPath();c.roundRect(278,220,44,70,22);c.fill();
  } else if(id==='vrMuseum') {
    c.beginPath();c.roundRect(154,102,292,135,40);c.fill();c.fillRect(135,134,25,70);c.fillRect(440,134,25,70);
    c.globalCompositeOperation='destination-out';for(const x of [235,365]){c.beginPath();c.ellipse(x,167,40,33,0,0,Math.PI*2);c.fill();}polygon([[275,238],[300,205],[325,238]]);
  } else if(id==='lottoAuto') {
    polygon([[215,36],[341,36],[393,88],[393,285],[215,285]]);
    c.globalCompositeOperation='destination-out';polygon([[341,36],[341,88],[393,88]]);
    c.fillRect(242,111,99,12);c.fillRect(242,140,122,12);
    polygon([[302,169],[269,226],[295,226],[279,266],[339,207],[310,207],[331,169]]);
  }
  c.globalCompositeOperation='source-over';
}
