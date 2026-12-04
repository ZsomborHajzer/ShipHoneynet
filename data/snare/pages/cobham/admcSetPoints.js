/***************************************************************************
//! 
//! admcSetPoints.js
//! 
//! define variables and functions for ADMC graphics
//!
//! author: Fwu
//!
//! created: 2/11/2011
//! last updated: 10/22/2012
//! 
//! Copyright Notice
//! All Rights Reserved. The information contained in this document is proprietary to
//! Sea Tel, Inc. This document may not be reproduced or distributed in any form
//! without prior consent of Sea Tel, Inc.  
//! Copyright � 2011 Sea Tel, Inc is doing business as Cobham SATCOM.  
***************************************************************************/
 
 var points;
 var pdPointsX;
 var pdPointsLv;
 var pdPointsAz;
 var pdPointsRel;
 var pdPointsSgl;
 var pdPointsHdg;
 
 var ctrPointsLv;
 var ctrPointsAz;
 var ctrPointsRel;
 var ctrPointsSgl;
 var ctrPointsHdg;
 
 var pointLv;
 var xCounterLv = 0;
 var lastXLv = 0; 
 var lastYLv = 0;
 var tLv;
 
 var pointAz;
 var xCounterAz = 0;
 var lastXAz = 0;
 var lastYAz = 0;
 var tAz;
 
 var pointRel;
 var xCounterRel = 0;
 var lastXRel = 0;
 var lastYRel = 0;
 var tRel;
 
 var pointSgl;
 var xCounterSgl = 0;
 var lastXSgl = 0; 
 var lastYSgl = 0;
 var tSgl;
 
 var pointHdg;
 var xCounterHdg = 0;
 var lastXHdg = 0; 
 var lastYHdg = 0;
 var tHdg;
 
// var opt1 = new jsPoint(0,65);
 var opt2 = new jsPoint(0,50);
 var clrbl = new jsColor('blue');
 var clrb = new jsColor('silver');
 var clrg = new jsColor('green')
 var clrr = new jsColor('red');
 var clry = new jsColor('fuchsia');
 var clrp = new jsColor('purple');
 var pen = new jsPen(clrr,1);
 
 var txtfont = new jsFont('Tahoma','bold','small','normal','normal');
 var txtClr = new jsColor('navy');
 var pair;
 var num; 
 var urlParams='';
 var numGrid=Math.floor(canvasWidth/xScale);
 var scaleFactor=1;
 var scaleFactor2=15;
 var firstcall=1;
 var valScale = (xScale/scaleFactor)*(-1);  //scale degree to xSacle number of pix and flip the sign of values so that up draw will be positive number		
 var valScale2 = (xScale/scaleFactor2)*(-1);
 
 var offSetAz='false';
 var offSetLv='false';
 var offSetRel='false';
 var offSetSgl='false';
 var offSetHdg='false';
 var offSet='false';
 var kAz = 0;
 var kLv = 0;
 var kRel = 0;
 var kSgl = 0;
 var kHdg = 0;
 var ky = 0;
 var azVal=0;
 var lvVal=0;
 var relVal=0;
 var sglVal=0;
 var hdgVal=0;
 var nyVal=0;
 
 var pastPct = 0.2;
 var numPoint = 82;
 var arrIndex = 0;
 var pdXpoint = 0;
 var isNewGraph=true;
 var lvReDraw=true;
 var isWebAlive=true;
 
	
 function nextGraphics(xScaleIn){
	 
   xScale = xScaleIn;
   urlParams='scale=' + xScale;
   numGrid=Math.floor(canvasWidth/xScale);	   
   firstcall=1;
   isNewGraph=true;
   valScale = (xScale/scaleFactor)*(-1);
   valScale2 = (xScale/scaleFactor2)*(-1);
   numPoint=410*pastPct;
   
   cleanUpPdArrays();
   
   if (xScale == '20'){
	   	dataBorderLimit = 2;
	   	numPoint=200*pastPct;
   }else if (xScale == '15'){
	   dataBorderLimit = 3;
	   numPoint=270*pastPct;
   }else if (xScale == '10'){
	   	dataBorderLimit = 5;
	   	numPoint=410*pastPct;
   }else {
	   dataBorderLimit = 2;
	   numPoint=160*pastPct;
   }
   
   if (dataTypeSel==1){
       reLoad();
       if (isSysLocked()){
    	   disableCliBtn();
 	   }     
   }else{ 
       reLoadPastData();
       disableBtn();
   } 
 }
  
 function isSysLocked(){
	 
	var isSysLocked = false;
	if (testType != null && testType=='QuadTest'){
		isSysLocked = parent.parent.parent.isSysLocked();	  
	}else{
		isSysLocked = parent.parent.isSysLocked();  
	} 
	 
	return isSysLocked;
 } 
 
 function doOnLoad(){
		 
     urlParams='scale=' + xScale;
     numPoint=410*pastPct;
     
     ctrPointsLv = new Array(getXDivNum());   // first set in setPointLv();
     ctrPointsAz = new Array(getXDivNum());
     ctrPointsRel = new Array(getXDivNum());
     ctrPointsSgl = new Array(getXDivNum());
     ctrPointsHdg = new Array(getXDivNum());
   
  	 if (dataTypeSel==1){
        //setAllPdPoints(20);
  		initScaleNum();
  		setInitPartialData();
  	    setPoints();
  		drawAll();
  		
        if (isSysLocked()){
     	   disableCliBtn();
  	    }    
  	 }else{
  		pct=1;
        setAllPdPoints(100);
  		drawAllPastData();
        disableBtn();
    } 	
 }
 
 function reLoadPastData(){
	pct=1;
    lastXLv=0; 
    lastYLv=0;
    lastXAz=0; 
    lastYAz=0;
    lastXRel=0; 
    lastYRel=0;
    lastXSgl=0; 
    lastYSgl=0;
    lastXHdg=0; 
    lastYHdg=0;
	setAllPdPoints(100);
    eraseCanvas();
    drawAllPastData();
  }
 
 
 function setAllPdPoints(percent){
    autoRefresh(urlStatic,"^",percent);   
    setPastDataPoints(document.getElementById('gRfrLv'),'LV');
    setPastDataPoints(document.getElementById('gRfrAz'),'AZ');
    setPastDataPoints(document.getElementById('gRfrRel'),'REL');
    setPastDataPoints(document.getElementById('gRfrSgl'),'Signal');
    setPastDataPoints(document.getElementById('gRfrHdg'),'Heading');
 }
 

 function reLoad(){
	 
   lastXLv=0; 
   lastYLv=0;
   lastXAz=0; 
   lastYAz=0;
   lastXRel=0; 
   lastYRel=0;
   lastXSgl=0; 
   lastYSgl=0;
   lastXHdg=0; 
   lastYHdg=0;
   
   //setAllPdPoints(20);
   initScaleNum();
   setPoints();
   eraseCanvas();
   drawAll();
 }
 
 function initScaleNum(){
	 
	  // get first point, set up scale
	  autoRefresh(url,",",20);   // refresh Lv, Az, Rel and Sgl at the same time
	  
	  //reset for getting scale num
	  xCounterLv = 0;
	  xCounterAz = 0;
	  xCounterRel = 0;
	  xCounterSgl = 0;
	  xCounterHdg = 0;
	  
	  setPointLv();
	  setPointAz(); 
	  setPointRel(); 
	  setPointSgl(); 
	  setPointHdg();
	  
	  //reset again for live data drawing
	  xCounterLv = 0;
	  xCounterAz = 0;
	  xCounterRel = 0;
	  xCounterSgl = 0; 
	  xCounterHdg = 0; 
 }
 
 
 function setInitPartialData(){
	 
	  pdPointsLv =  new Array(1);
	  pdPointsAz =  new Array(1);
	  pdPointsRel =  new Array(1);
	  pdPointsSgl = new Array(1);
	  pdPointsHdg = new Array(1);
	  
	  pdPointsLv[0] = new Array(0,0);
	  pdPointsAz[0] = new Array(0,0);
	  pdPointsRel[0] = new Array(0,0);
	  pdPointsSgl[0] = new Array(0,0);
	  pdPointsHdg[0] = new Array(0,0);
	  
	  ctrPointsLv[0] = new Array(0,0);
	  ctrPointsAz[0] = new Array(0,0);
	  ctrPointsRel[0] = new Array(0,0);
	  ctrPointsSgl[0] = new Array(0,0);  
	  ctrPointsHdg[0] = new Array(0,0);  
 }
 
 function cleanUpPdArrays(){
	 
	 ctrPointsLv = new Array(getXDivNum());   
	 ctrPointsAz = new Array(getXDivNum());
	 ctrPointsRel = new Array(getXDivNum());
	 ctrPointsSgl = new Array(getXDivNum());
	 ctrPointsHdg = new Array(getXDivNum());
	 
	 pdPointsLv =  new Array();
	 pdPointsAz =  new Array();
	 pdPointsRel =  new Array();
	 pdPointsSgl = new Array();  
	 pdPointsHdg = new Array();  
 }
 
 function drawAll(){
	 
     drawPartialPastData();
     
     if (!isNewGraph){
    	 setTimeout('redrawAll()', 3000);
     }else{
    	 redrawAll(); 
     }
 }

 function centerGraph(){
		
   lvReDraw=true; 
   isNewGraph=false;

   lastXLv=0; 
   lastYLv=0;	   
   lastXAz=0; 
   lastYAz=0;
   lastXRel=0; 
   lastYRel=0;
   lastXSgl=0; 
   lastYSgl=0;
   lastXHdg=0; 
   lastYHdg=0;
   	   
   initScaleNum();
   setPoints();
   eraseCanvas();
	   
   centerPartialPastData();    
   setTimeout('redrawAll()', 1100);    
 }
 
 function drawAllPastData(){
	if (hdgIncl == 'true'){
	    drawPastData('canvasHdg', getPdPointsHdg(), 'Pacing', 'Heading', unitX, unitDegY,opt1, clrg, txtStartPtX1,txtStartPtY1, txtStartPtBase, baseLabel, kHdg);		
	}else{
        drawPastData('canvasLv', getPdPointsLv(), 'Pacing', 'LV', unitX, unitDegY,opt1, clrg, txtStartPtX1,txtStartPtY1, txtStartPtBase, baseLabel, kLv);		
	}
    drawPastData('canvasAz', getPdPointsAz(),'Pacing', 'AZ', unitX, unitDegY, opt2,clry, txtStartPtX,txtStartPtY, txtStartPtBase, baseLabel, kAz);	
	drawPastData('canvasRel', getPdPointsRel(),'Pacing', 'REL', unitX, unitDegY,opt2, clrbl, txtStartPtX,txtStartPtY, txtStartPtBase, baseLabel, kRel);
	drawPastData('canvasSgl', getPdPointsSgl(),'Pacing', 'Signal', unitX, unitDbY, opt2, clrp, txtStartPtX,txtStartPtY, txtStartPtBase, baseLabel, kSgl);	
 }
  
 function drawPartialPastData(){
	
	if (hdgIncl == 'true'){
		setPdPoints(getCtrPointsHdg(), 'Heading');   
		drawPastData('canvasHdg', getPdPointsHdg(), 'Pacing', 'Heading', unitX, unitDegY, opt1, clrg, txtStartPtX1,txtStartPtY1, txtStartPtBase, baseLabel, kHdg);		
		xCounterHdg = getPdPointsHdg().length;		
	}else{	
		setPdPoints(getCtrPointsLv(), 'LV');    // transfer array contents to pdPointsLv array
		drawPastData('canvasLv', getPdPointsLv(), 'Pacing', 'LV', unitX, unitDegY, opt1, clrg, txtStartPtX1,txtStartPtY1, txtStartPtBase, baseLabel, kLv);		
		xCounterLv = getPdPointsLv().length;
    }
 
	setPdPoints(getCtrPointsAz(), 'AZ'); 
	drawPastData('canvasAz', getPdPointsAz(),'Pacing', 'AZ', unitX, unitDegY, opt2,clry, txtStartPtX,txtStartPtY, txtStartPtBase, baseLabel, kAz);	
	xCounterAz = getPdPointsAz().length;
	  
	setPdPoints(getCtrPointsRel(), 'REL'); 
	drawPastData('canvasRel', getPdPointsRel(),'Pacing', 'REL', unitX, unitDegY,opt2, clrbl, txtStartPtX,txtStartPtY, txtStartPtBase, baseLabel, kRel);
    xCounterRel = getPdPointsRel().length;
		 
    setPdPoints(getCtrPointsSgl(), 'Signal'); 
	drawPastData('canvasSgl', getPdPointsSgl(),'Pacing', 'Signal', unitX, unitDbY, opt2, clrp, txtStartPtX,txtStartPtY, txtStartPtBase, baseLabel, kSgl);	
	xCounterSgl = getPdPointsSgl().length; 	
 }
 
 function centerPartialPastData(){
	
	if (hdgIncl == 'true'){
		xCounterHdg = getCtrPointsSize(getCtrPointsHdg(), 'Heading');   // kLv and xCounterLv are reset here
		drawPastData('canvasHdg', getCtrPointsHdg(), 'Pacing', 'Heading', unitX, unitDegY, opt1, clrg, txtStartPtX1,txtStartPtY1, txtStartPtBase, baseLabel, kHdg);		
	}else{
		xCounterLv = getCtrPointsSize(getCtrPointsLv(), 'LV');   
		drawPastData('canvasLv', getCtrPointsLv(), 'Pacing', 'LV', unitX, unitDegY, opt1, clrg, txtStartPtX1,txtStartPtY1, txtStartPtBase, baseLabel, kLv);		
	}
	
	xCounterAz = getCtrPointsSize(getCtrPointsAz(),'AZ');
	drawPastData('canvasAz', getCtrPointsAz(),'Pacing', 'AZ', unitX, unitDegY, opt2,clry, txtStartPtX,txtStartPtY, txtStartPtBase, baseLabel, kAz);	
	
	xCounterRel = getCtrPointsSize(getCtrPointsRel(),'REL');
	drawPastData('canvasRel', getCtrPointsRel(),'Pacing', 'REL', unitX, unitDegY,opt2, clrbl, txtStartPtX,txtStartPtY, txtStartPtBase, baseLabel, kRel);
    
	xCounterSgl = getCtrPointsSize(getCtrPointsSgl(),'Signal');
	drawPastData('canvasSgl', getCtrPointsSgl(),'Pacing', 'Signal', unitX, unitDbY, opt2, clrp, txtStartPtX,txtStartPtY, txtStartPtBase, baseLabel, kSgl);	
 }
 
 function redrawAll(){
	 
	 isWebAlive = true;
	 
	 if (hdgIncl == 'true'){
		 redrawHdg();
	 }else{
		 redrawLv();
	 }
	 redrawAz();
	 redrawRel();
	 redrawSgl();
  }
 
 function redrawLv(){
	  
	 if (isWebAlive){	
	 
	     autoRefresh(url,",",20);   // refresh Lv, Az, Rel, Sgl and Hdg at the same time
	
		 if (lvReDraw){             // after complete first draw, redrawLv (or the one right after autoRefresh) goes one time faster than AZ, CL and Signal. So, we need a brake here.
			setPointLv();  
	        redraw('canvasLv', clrg, getPointLv(), opt1, xCounterLv);
	        lvReDraw = false;
		 }
		 
		 if (testType != null && testType=='QuadTest'){
			  isWebAlive = parent.parent.parent.serverAlive;	  
		 }else{
			  isWebAlive = parent.parent.serverAlive;  
		 }
		  
	     if (isWebAlive){	  
		    tLv=setTimeout('redrawLv()', 1000*pct);
		 }
     }
  } 
 
 
  function redrawHdg(){
	  
	 if (lvReDraw){  
		 
	     autoRefresh(url,",",20);   // refresh Lv, Az, Rel, Sgl and Hdg at the same time
	
		 if (lvReDraw){      
			setPointHdg();  
	        redraw('canvasHdg', clrg, getPointHdg(), opt1, xCounterHdg);
	        lvReDraw = false;
		 }
		 
		 if (testType != null && testType=='QuadTest'){
			  isWebAlive = parent.parent.parent.serverAlive;	  
		 }else{
			  isWebAlive = parent.parent.serverAlive;  
		 }
		 
	     if (isWebAlive){	  
		    tLv=setTimeout('redrawHdg()', 1000*pct);
		 }
     }
  } 
  
  function redrawAz(){
	  if (isWebAlive){	
		  setPointAz();    
		  redraw('canvasAz', clry, getPointAz(), opt2, xCounterAz);
		  tAz=setTimeout('redrawAz()', 1000*pct);
	 } 
  } 
  
  function redrawRel(){
	  if (isWebAlive){	
		  setPointRel();    
		  redraw('canvasRel', clrbl, getPointRel(), opt2, xCounterRel);
		  tRel=setTimeout('redrawRel()', 1000*pct);
	 }
  } 
  
  function redrawSgl(){
	  if (isWebAlive){	
		  setPointSgl();  
		  redraw('canvasSgl', clrp, getPointSgl(), opt2, xCounterSgl);    
		  tSgl=setTimeout('redrawSgl()', 1000*pct);
     }
     
     lvReDraw = true;
  } 
 
  function getLvRfrValue(){
 	 return document.forms[0].gRfrLv.value;
  }
  
  function getAzRfrValue(){
 	 return document.forms[0].gRfrAz.value;
  }
  
  function getRelRfrValue(){
     return document.forms[0].gRfrRel.value;
  }
  
  function getSglRfrValue(){
       return document.forms[0].gRfrSgl.value;
  }
  
  function getHdgRfrValue(){
      return document.forms[0].gRfrHdg.value;
  }
 
  function getPastDataPoints(){
    return pdPointsX;
  }

  function getPdPointsLv(){
     return pdPointsLv;
  }
  
  function getPdPointsAz(){
     return pdPointsAz;
  }
  
  function getPdPointsRel(){
     return pdPointsRel;
  }
  
  function getPdPointsSgl(){
     return pdPointsSgl;
  }
  
  function getPdPointsHdg(){
	  return pdPointsHdg;
  }
 
  function setPdPoints(crtArr, type){
	   
	   var len = crtArr.length;
	   var i = 0;
	   var tmpArr;
	   
	   for (i = 0; i < len; i++){
		   if(crtArr[i] == null){
			   break;
		   }
	   }
	   
	   var k = eval(i - numPoint - 1);
	   
	   if (k>=0){
		   
		   tmpArr = swapArrays(crtArr, k, i, numPoint, getXDivNum());
		   
		   if (type == 'LV'){
			   		  
			   pdPointsLv = tmpArr[0];
			   ctrPointsLv = tmpArr[1];
			  			     		   
		   }else if (type == 'AZ'){
			   			  
			   pdPointsAz = tmpArr[0];
			   ctrPointsAz = tmpArr[1];
			   		   
		   }else if (type == 'REL'){
			   				   
			   pdPointsRel = tmpArr[0];
			   ctrPointsRel = tmpArr[1];			
			   
		   }else if (type == 'Signal'){
			   			   
			   pdPointsSgl = tmpArr[0];
			   ctrPointsSgl = tmpArr[1];
			   			 
		   }else if (type == 'Heading'){
			   			   			   
			   pdPointsHdg = tmpArr[0];
			   trPointsHdg = tmpArr[1];		   			  
		   }   		        
	   } 
  }
 

 function getCtrPointsSize(crtArr, type){
	  
	   var len = crtArr.length;
	   var i = 0;
	   var averageVal = 0;
	   var sumVal = 0;
	   
	   for (i = 0; i < len; i++){
		   if(crtArr[i] == null){
			   break;
		   }else{
			   sumVal = eval(crtArr[i][1]) + sumVal;
		   } 
	   }
	   
	   // In DacRemP, when center live drawing, the latest value is used as a standard value for centralizing the graph 
	   // so that the coming values will be plotted close to the baseline
	   averageVal = crtArr[i-1][1];  
	   //averageVal = eval(sumVal / (i-1));
	   
	   if (type == 'LV'){
		   kLv = getBaseValue(averageVal);
	   }else if (type == 'AZ'){
	       kAz = getBaseValue(averageVal);
	   }else if (type == 'REL'){
	       kRel = getBaseValue(averageVal);
	   }else if (type == 'Signal'){
	       kSgl = getBaseValue(averageVal);
	   }else if (type == 'Heading'){
	       kHdg = getBaseValue(averageVal);    
	   }   
	      
	  return i;
  }
 
  function getCtrPointsLv(){ 
	  return ctrPointsLv;
  }
 
  function getCtrPointsAz(){ 
	  return ctrPointsAz;
  }
 
  function getCtrPointsRel(){ 
	  return ctrPointsRel;
  }
 
  function getCtrPointsSgl(){ 
	  return ctrPointsSgl;
  }
  
  function getCtrPointsHdg(){ 
	  return ctrPointsHdg;
  }
 
  function getPoints(){
     return points;
  }
  
  function getPointLv(){
	 return  pointLv;
  }
  
  function getPointAz(){
	 return  pointAz;
  }
  
  function getPointRel(){
	 return pointRel;
  }
  
  function getPointSgl(){
	 return pointSgl;
  }
  
  function getPointHdg(){
	 return pointHdg;
  }
  
  function getXDivNum(){
     return getGridNum()*pacingRate; 
  }
  
  function getGridNum(){	
	 return numGrid;
  }
   
  function getRatio(){
    return xScale/defaultDivLen;
  }  
	
  function setPastDataPoints(gRfrObj, gType){
	 	 
	 var pdPoints = new Array();
     var gylists = gRfrObj.value;

     if(gylists != null){
     
       var valy = gylists.split(',');       
       var i = 0;
       var averageVal = 0;
       var sumVal = 0;
       var vy = 0;
       ky = 0;
                 
       valy.reverse();                            // since latest historic data were read first in CGI
       
       for (i = 0; i < valy.length - 1; i++){     // last elements in valy is empty string  
    	   if (valy[i].length != 0){
      		  vy = valy[i];
      	   }else{
      		  vy = 0;
      	   }
	       pdPoints[i] = new Array(pacingRate*i*getRatio(),vy);                   
	       sumVal = eval(vy) + sumVal;
       }
       	   
	   averageVal = eval(sumVal / i);	   	  
	   ky = getBaseValue(averageVal);
	   if (Math.abs(ky) > 0){
		    offSet='true';
	   }
    }
	
    xCounter = 0;
	xCounterLv = 0;
	xCounterAz = 0;
	xCounterRel = 0;
	xCounterSgl = 0;
	
	
	
	if (gType=='LV'){
	   pdPointsLv = pdPoints;
	   kLv = ky;
	   offSetLv=offSet;
	}else if(gType=='AZ'){
	   pdPointsAz = pdPoints;
	   kAz = ky;
	   offSetAz=offSet;
	}else if(gType=='REL'){
	   pdPointsRel = pdPoints;
	   kRel = ky;
	   offSetRel=offSet;
	}else if(gType=='Signal'){
	   pdPointsSgl = pdPoints;
	   kSgl = ky;
	   offSetSgl=offSet;
	}else if(gType=='Heading'){
		pdPointsHdg = pdPoints;
		kHdg = ky;
	    offSetHdg=offSet;  
	}else{
	   pdPointsX = pdPoints;
	}
	
	return;
 }		
  	
 function setPoints(){
	 
	 points = new Array();
	 xCounter = 0;
     var tmpIndex = 0;
	 var valx;
               
     for (i = xCounter; i < getXDivNum(); i++){
 	  
	   valx = pacingRate*xCounter*getRatio();
    
       if(xCounter > 0 && i == xCounter){
       
           if(tmpIndex==0){
                points[tmpIndex] = new jsPoint(lastXLv,lastYLv); 
                tmpIndex++;
           }
                         
           points[tmpIndex] = new jsPoint(valx,0); 
        		   
           xCounter = i + 1;
           lastXLv=valx;
           lastYLv=0;
           
       }else{
           points[tmpIndex] = new jsPoint(valx,0); 
           xCounter = i + 1;
       }  
       
       tmpIndex++; 
    }	
 
    xCounter = 0;
	xCounterLv = 0;
	xCounterAz = 0;
	xCounterRel = 0;
	xCounterSgl = 0;
	xCounterHdg = 0;
	
	return;
  }


  function setPointLv(){
	  
     pair = new Array();              	
    
     if (xCounterLv < getXDivNum()){
 
    	 lvVal = getLvRfrValue();
         
         if (xCounterLv==0){
       	      kLv = getBaseValue(lvVal);
			  if (Math.abs(kLv) > 0){
				  offSetLv='true';
			  }
		 }
         
         pair[0] = pct*pacingRate*xCounterLv*getRatio(); 
         pair[1] = scaleValue(kLv, offSetLv, lvVal, dataBorderLimit, valScale);      
         pointLv = new jsPoint(eval(pair[0]),eval(pair[1]));
         ctrPointsLv[xCounterLv] = new Array(pair[0],lvVal);
         
         xCounterLv++;
         lastXLv=pair[0];
         
         if (getXDivNum() == xCounterLv){
            xCounterLv = 0;
         }		
      }	
  
	  return;
  }
  
  
  function setPointAz(){
  
      pair = new Array();
      
      if (xCounterAz < getXDivNum()){
     	  
          azVal = getAzRfrValue();
         
          if (xCounterAz==0){
        	  kAz = getBaseValue(azVal);
			  if (Math.abs(kAz) > 0){
				  offSetAz='true';
			  }
		  }
          
          pair[0] = pct*pacingRate*xCounterAz*getRatio();	
          pair[1] = scaleValue(kAz, offSetAz, azVal, dataBorderLimit, valScale);        
		  pointAz = new jsPoint(eval(pair[0]),eval(pair[1]));
		  ctrPointsAz[xCounterAz] = new Array(pair[0],azVal);
		  
          xCounterAz++;
          lastXAz=pair[0];
          
          if (getXDivNum() == xCounterAz){
             xCounterAz = 0;
          }	
       }	
	  
	   return;
  }
  
  function setPointRel(){
  
      pair = new Array();
     
      if (xCounterRel < getXDivNum()){
 
    	  relVal = getRelRfrValue();
          
         if (xCounterRel==0){
       	      kRel = getBaseValue(relVal);
			  if (Math.abs(kRel) > 0){
				  offSetRel='true';
			  }
		 }
         
         pair[0] = pct*pacingRate*xCounterRel*getRatio();
         pair[1] = scaleValue(kRel, offSetRel, relVal, dataBorderLimit, valScale);         
 	     pointRel = new jsPoint(eval(pair[0]),eval(pair[1]));
 	     ctrPointsRel[xCounterRel] = new Array(pair[0],relVal);
 	     
         xCounterRel++;
         lastXRel=pair[0];
         
         if (getXDivNum() == xCounterRel){
             xCounterRel = 0;
         }	
       }	
	   
	  return;
  }
  
  function setPointSgl(){
  
      pair = new Array();
    
      if (xCounterSgl < getXDivNum()){
 
    	 sglVal = getSglRfrValue();
 		 
         if (xCounterSgl==0){
        	 kSgl = getBaseValue(sglVal);
			 if (Math.abs(kSgl) > 0){
			   offSetSgl='true';
			 }
		 }
 		 
         pair[0] = pct*pacingRate*xCounterSgl*getRatio();	
         pair[1] = scaleValue(kSgl, offSetSgl, sglVal, dataBorderLimit, valScale2);
         pointSgl = new jsPoint(eval(pair[0]),eval(pair[1]));
         ctrPointsSgl[xCounterSgl] = new Array(pair[0],sglVal);
         
         xCounterSgl++;
         lastXSgl=pair[0];
           
         if (getXDivNum() == xCounterSgl){
             xCounterSgl = 0;		 
         }
 		
       }	
	   
	  return;
  }
  
  function setPointHdg(){
	  
     pair = new Array();              	
    
     if (xCounterHdg < getXDivNum()){
 
    	//hdgVal = getHdgRfrValue();     
    	     	
    	 hdgVal = trimLeadingZero(getHdgRfrValue());   // heading may come with leading zeros such as "005.09" eval() have troubles to convert with leading zero
	     
    	 /*
    	 var isZero = hdgVal.charAt(0);

    	 while(isZero == '0'){
    	 hdgVal = hdgVal.substring(1, hdgVal.length);
    		 isZero = hdgVal.charAt(0);
     	 }
     	 */
        
         if (xCounterHdg==0){
       	      kHdg = getBaseValue(hdgVal);
			  if (Math.abs(kHdg) > 0){
				  offSetHdg='true';
			  }
		 }
         
         pair[0] = pct*pacingRate*xCounterHdg*getRatio(); 
         pair[1] = scaleValue(kHdg, offSetHdg, hdgVal, dataBorderLimit, valScale);      
         pointHdg = new jsPoint(eval(pair[0]),eval(pair[1]));
         ctrPointsHdg[xCounterHdg] = new Array(pair[0],hdgVal);
         
         xCounterHdg++;
         lastXHdg=pair[0];
         
         if (getXDivNum() == xCounterHdg){
            xCounterHdg = 0;
         }		
      }	
  
	  return;
  }
  
  function drawPastData(canvas, pdPoints, textX, textY, unitX, unitY, opt, dotClr, txtStartPtX,txtStartPtY,txtStartPtBase, textB, scaleK){
        
	  var gr = new jsGraphics(document.getElementById(canvas));
      var dTextX = textX + ' ' + unitX;
	  var dTextY = textY + ' ' + unitY;
	  var dTextB = textB + ' ' + scaleK;
	  var txtClrB = txtClr;
	  var offset;
	  var px;
	  var py;
	  
      gr.setOrigin(opt);
      gr.showGrid(xScale,false,clrb); 
      
      if (textY=='LV'){
    	  txtClrB = clrg;
    	  offset = offSetLv;
      }else if (textY=='Heading'){
          txtClrB = clrg;
          offset = offSetHdg;	  
      }else  if (textY=='AZ'){
    	  txtClrB = clry;
    	  offset = offSetAz;
      }else  if (textY=='REL'){
    	  txtClrB = clrbl;
    	  offset = offSetRel;
      }else if (textY=='Signal'){
          gr.drawText(dTextX, txtStartPtX,txtfont,txtClr,txtAreaLen,'left');
          txtClrB = clrp;
          offset = offSetSgl;
      }
      
	  gr.drawText(dTextY, txtStartPtY,txtfont,txtClr,txtAreaLen,'left');
   	  gr.drawText(dTextB, txtStartPtBase,txtfont,txtClrB,txtAreaLen,'left');
      gr.drawCurve(pen,getPoints(),0); 
	  	      
	  for (i=0; i < pdPoints.length; i++){
	    	    	         	  
	     //rescale plotted points based on scaleK which may be different than the one for last draw
		 try{
			 px = pdPoints[i][0];
		 }catch(e){
		     //alert(e);
		 }
		 
         if (textY=='Signal'){
        	 try{
			    py = scaleValue(scaleK, offset, pdPoints[i][1], dataBorderLimit, valScale2);
			 }catch(e){
			    //alert(e);
			 }
		 }else{
			 try{
		        py = scaleValue(scaleK, offset, pdPoints[i][1], dataBorderLimit, valScale);
			 }catch(e){
			    //alert(e);
			 }
		 }
	         
	     if (px != null && py != null){    
			 gr.fillCircle(dotClr,new jsPoint(eval(px),eval(py)),dotSize);  
		 }		 
	  }     
  } 	  

  function redraw(canvas, clr, point, opt, xCounter){   // xCounter is not used here but if it is not passed in, redraw does not work
		 	  
     var canv = document.getElementById(canvas); 
     var grOld = new jsGraphics(canv); 	 
     
     grOld.setOrigin(opt);
     grOld.fillCircle(clr,point,dotSize);
     
     if (xCounter == 0){
    	 
       lvReDraw=true; 
       isWebAlive=false;
       isNewGraph=false;
    	 
       grOld.clear();
       grOld=null;
       firstcall=1;
  
       eraseCanvas();
       reLoad();
     }
  } 
  
  function autoRefresh(url,seperator,percent){
	  	  
	  if (!isWebAlive){	
		   return false;
	  }   
  
	  var xmlhttp;
	  try{
		  xmlhttp = parent.parent.getAjaxReqObj();
	  }catch(e){
		  //
	  }
	  if (xmlhttp == null){
		  try{
			  xmlhttp = parent.parent.parent.getAjaxReqObj();
		  }catch(e){
			  //
		  }
	  }
	  
	   
	  xmlhttp.open('POST',url,false);
	  xmlhttp.setRequestHeader("Content-type","application/x-www-form-urlencoded");
	  xmlhttp.send(urlParams.concat('&firstcall=').concat(firstcall).concat('&percent=').concat(percent));
	   
	  if (xmlhttp.readyState == 4) {  
    	
        if (xmlhttp.status==200){ 

	        var response = null;
	        try{
	        	response = parent.parent.trimLeadingBlankElements(xmlhttp.responseText,'|');
	        }catch(e){
	        	//
	        }
	        if (response == null){
	  		  try{
	  			response = parent.parent.parent.trimLeadingBlankElements(xmlhttp.responseText,'|');
	  		  }catch(e){
	  			  //
	  		  }
	  	  }
	        
	        if (response != null){	        	
	        	  response = response.split(seperator); 
	        	                  	              
		          document.getElementById('gRfrLv').value = response[0];
	              document.getElementById('gRfrAz').value = response[1];
	              document.getElementById('gRfrRel').value = response[2];
	              document.getElementById('gRfrSgl').value = response[3];	          
                  document.getElementById('gRfrHdg').value = response[4];                         
	        }
    	}else{ 
    		
              xmlhttp.abort();
              parent.parent.noRspsCount++;
              
   		      if (firstcall==1){
   		    	 firstcall=0;
   		      }else{
                 stopXmlHttpReq();
              }   
        } 
        
        firstcall=0;
      }  
      
      return true;
  }
  
  
  function eraseCanvas(){
  
	if (hdgIncl == 'true'){
	    var canvHdg = document.getElementById('canvasHdg'); 
		var grOldHdg = new jsGraphics(canvHdg);
		grOldHdg.clear();
		grOldHdg=null; 
		clearTimeout(tHdg);
	}else{
	    var canvLv = document.getElementById('canvasLv'); 
		var grOldLv = new jsGraphics(canvLv);
		grOldLv.clear();
		grOldLv=null; 
		clearTimeout(tLv);
	}
	
	var canvAz = document.getElementById('canvasAz'); 
	var grOldAz = new jsGraphics(canvAz);
	grOldAz.clear();
	grOldAZ=null; 
	clearTimeout(tAz);
	
	var canvRel = document.getElementById('canvasRel'); 
	var grOldRel = new jsGraphics(canvRel);
	grOldRel.clear();
	grOldRel=null;
	clearTimeout(tRel); 
	
	var canvSgl = document.getElementById('canvasSgl'); 
	var grOldSgl = new jsGraphics(canvSgl);
	grOldSgl.clear();
	grOldSgl=null; 
	clearTimeout(tSgl);
 }
 
function stopXmlHttpReq(){
  if (hdgIncl == 'true'){
	  clearTimeout(tHdg);	
  }else{
	  clearTimeout(tLv);	
  }
  
  clearTimeout(tAz);
  clearTimeout(tRel); 
  clearTimeout(tSgl);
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
 
 
	 
  

