/***************************************************************************
//! 
//! liveAnt.js
//! 
//! define variables and functions for live status and graphs 
//!
//! author: Fwu
//!
//! created: 12/30/2011
//! last updated: 1/16/2013
//! 
//! Copyright Notice
//! All Rights Reserved. The information contained in this document is proprietary to
//! Sea Tel, Inc. This document may not be reproduced or distributed in any form
//! without prior consent of Sea Tel, Inc.  
//! Copyright © 2011 Sea Tel, Inc is doing business as Cobham SATCOM.  
***************************************************************************/

var canvasDiv,grOldLv,gr;
var clr='#FFFFFF';
var clrRel='#DF7401';
var penWidth=1;
var shpPenWidth=7;     
var col = new jsColor(clr);
var colRel = new jsColor(clrRel);
var pen = new jsPen(col,penWidth);
var penRel = new jsPen(colRel,penWidth);
var penShp = new jsPen(col,shpPenWidth);
var ten=0;

var r=50;       // hdg radius
var elr=90;     // el radius
//var po = new jsPoint(220,62);  // hdg
var po = new jsPoint(120,62);  // hdg

var txtAreaLen = 5;
var txtfont = new jsFont('Tahoma','bold','small','normal','normal');
var txtClr = new jsColor('#FFFFFF');
var txtStartPtX1;
var txtStartPtY1;

var width=177; 
var height=190;
var startAngle=180;
var swapAngle=90;

var hdg=0;
var rel=0;
var el=0;
var az=0;
var lpolang;
var cpolang;
var satlon = '';
var satsph = '';
var elShow=0;
var elj=270;
var elc=0;
var y=0; 
var x=0;
var y1=0; 
var x1=0;
var y11=0; 
var x11=0;
var y2=0; 
var x2=0;
var y22=0; 
var x22=0;
var yRel=0; 
var xRel=0;
var ox=52;
var oy=60;

var clrPen,or,radians,radiansAz,lhdg,rhdg,points,point1,pointx,pointy;
var isgx='false';
//var iscircpol='false';

function init(){
	setIsGx(); 
	//setIsCircPoType(); 
	setDrawPoint();
}

function setIsGx(){
	isgx = document.getElementById('isgx').value;  
}

//function setIsCircPoType(){
//	iscircpol = document.getElementById('iscircpol').value;  
//}

function setDrawPoint(){
	
  canvasDiv=document.getElementById("canvas");
  gr=new jsGraphics(canvasDiv);
  col=new jsColor(clr);
  pen=new jsPen(col,penWidth);
  
  setStatusVals();
  
  fillClosedCurve();
  displayHdgAz();
  
  setTimeout('redraw()', 1000);
}
  

function redraw(){

   setStatusVals();
   
   canvasDiv=document.getElementById("canvas");
   grOldLv = new jsGraphics(canvasDiv);
   grOldLv.clear();
   
   canvasDiv=document.getElementById("canvas");
   gr=new jsGraphics(canvasDiv);
 
   fillClosedCurve();
   displayHdgAz();
   
   setTimeout('redraw()', 1000);
	   
 }

 function setStatusVals(){
 
   var spairs;
   var statuVals = parent.statuVals;
   
   if(statuVals != null && statuVals.length > 1){

       spairs = statuVals.split(';');
        
	   for (i=0; i<spairs.length; i++){
           
           var pairStr = spairs[i];   
           var pair = pairStr.split('=');
           
           if (pair[0] == 'hdg'){
		      hdg = eval( trimLeadingZero( pair[1] ) );
		   }else if (pair[0] == 'az'){
		      az = eval(pair[1]);
		   }else if (pair[0] == 'el'){
			  el = eval(pair[1]);
		   }else if (pair[0] == 'rel'){
			  rel = eval(pair[1]);	
		   }else if (pair[0] == 'lp'){
			  lpolang = eval(pair[1]);	
		   }else if (pair[0] == 'cp'){
			  cpolang = eval(pair[1]);	
		   }else if (pair[0] == 'lon') {
		      satlon = pair[1];
		   }else if (pair[0] == 'slon'){
			  satlon = pair[1];
		   }else if (pair[0] == 'sp'){
			  satsph = pair[1];
		   }else if (pair[0] == 'ssp') {
		      satsph = pair[1];
		   }else if (pair[0] == 'poltype'){
			   parent.poltype = pair[1];        //refresh polarization type	  	  
		   }else if (pair[0] == 'lock'){
			   parent.syslock = pair[1];        //refresh sysLock status
		   } 
	    }
    }
 
 }
 
 function trimLeadingZero(hdg){
	  
	  var leadZero = hdg.charAt(0);
	  var afterFirstZero='?';
	 
	  try{
		 afterFirstZero = hdg.charAt(1);
	  }catch(e){
		 afterFirstZero='?';
	  }
	 
	  if (leadZero == '0' && hdg.length > 1 && afterFirstZero !='.'){     // exlude the case hdg = 0.0 and hdg = 0
		  hdg = hdg.substr(1,hdg.length);
		  leadZero = hdg.charAt(0);
		  if (leadZero == '0'){
			  hdg = hdg.substr(1,hdg.length);
		  }
	  }
	 
	 return hdg;
 }
 

function fillClosedCurve(){

  canvasDiv=document.getElementById("canvas");
  gr=new jsGraphics(canvasDiv);
 
  gr.drawCircle(pen,po,r);
  
  //Label
  txtStartPtX1 = new jsPoint(174,52);  
  txtStartPtY1 = new jsPoint(118,-3);
  txtStartPtX2 = new jsPoint(43,52);  
  txtStartPtY2 = new jsPoint(110,113);
  txtStartPtY11 = new jsPoint(160,15);
  txtStartPtX11 = new jsPoint(160,95); 
  txtStartPtY22 = new jsPoint(58,95);
  txtStartPtX22 = new jsPoint(58,15);  
  
  gr.drawText("0", txtStartPtY1,txtfont,txtClr,txtAreaLen,'left');
  gr.drawText("45", txtStartPtY11,txtfont,txtClr,txtAreaLen,'left');
  gr.drawText("90", txtStartPtX1,txtfont,txtClr,txtAreaLen,'left'); 
  gr.drawText("135", txtStartPtX11,txtfont,txtClr,txtAreaLen,'left'); 
  gr.drawText("180", txtStartPtY2,txtfont,txtClr,txtAreaLen,'left');
  gr.drawText("225", txtStartPtY22,txtfont,txtClr,txtAreaLen,'left');
  gr.drawText("270", txtStartPtX2,txtfont,txtClr,txtAreaLen,'left'); 
  gr.drawText("315", txtStartPtX22,txtfont,txtClr,txtAreaLen,'left'); 
 
  gr.setOrigin(po);
  
  //heading
  gr.fillPolygon(col,getShpPoints(hdg));

  //az
  radiansAz = eval((az-90)*0.01745);
  clrPen = whichPen(radiansAz,or,r);
  gr.drawPolyline(clrPen,getAntPoints(radiansAz, r));
  
}

function getShpPoints(hdg){

  var hdgadj=hdg;
	
  // adjust hdg so that hdg graph would not have 1 pix shifted at the 4 particular positions. 1 pix shift is caused by fraction of calculation
  // The adjustment is for drawing only (better visual effect)
  if (hdg == 360 || hdg == 0){
	  hdgadj = 359; 
  }else if (hdg == 90){
	  hdgadj = 89; 
  }else if(hdg == 180){
	  hdgadj = 181; 	  
  }else if (hdg == 270){
	  hdgadj = 271; 	
  }
  
  or = eval((hdgadj-90)*0.01745);
  // or = eval((hdg-90)*0.01745);
  y = Math.ceil((r-1) * Math.sin(or)); 
  x = Math.ceil((r-1) * Math.cos(or));
  
  lhdg=hdgadj-10;
  //lhdg=hdg-10;
  radians = eval((lhdg-90)*0.01745);
  y1 = Math.ceil((r-15) * Math.sin(radians)); 
  x1 = Math.ceil((r-15) * Math.cos(radians));
  y11 = eval(-y1);
  x11 = eval(-x1);
  
  rhdg=hdgadj+10;
  //rhdg=hdg+10;
  radians = eval((rhdg-90)*0.01745);
  y2 = Math.ceil((r-15) * Math.sin(radians)); 
  x2 = Math.ceil((r-15) * Math.cos(radians));
  y22 = eval(-y2);
  x22 = eval(-x2);
  
  points=new Array();
  points[0]=new jsPoint(x,y);
  points[1]=new jsPoint(x1,y1);
  points[2]=new jsPoint(x22,y22);
  points[3]=new jsPoint(x11,y11);
  points[4]=new jsPoint(x2,y2);
 
  return points;

}

function getAntPoints(radians, r){

    y = Math.ceil((r-5) * Math.sin(radians)); 
    x = Math.ceil((r-5) * Math.cos(radians));
    
    if (Math.abs(x)< 2){
      x = 0;
    }
    if (Math.abs(y)< 2){
      y = 0;
    }
    
    y1 = eval(-y*0.18);
    x1 = eval(-x*0.18);
	
    points=new Array();	
	points[0]=new jsPoint(x,y);
    points[1]=new jsPoint(x1,y1);
	
    return points;
} 

function whichPen(radiansRel, radians, r){

    //Hdg
    y = Math.ceil((r-5) * Math.sin(radians)); 
    x = Math.ceil((r-5) * Math.cos(radians));
    
    if (Math.abs(x)< 2){
      x = 0;
    }
    if (Math.abs(y)< 2){
      y = 0;
    }
    
    y1 = -y;
    x1 = -x;
	
	//Rel
	yRel = Math.ceil((r-5) * Math.sin(radiansRel)); 
    xRel = Math.ceil((r-5) * Math.cos(radiansRel));
    
    if (Math.abs(xRel)< 2){
      xRel = 0;
    }
    if (Math.abs(yRel)< 2){
      yRel = 0;
    }
    
    if (Math.abs(xRel - x) < 10 && Math.abs(yRel - y) < 10){
	  return penRel;
	}else if (Math.abs(xRel - x1) < 10 && Math.abs(yRel - y1) < 10){
	  return penRel;
	}else{
	  return pen;
	}
} 

