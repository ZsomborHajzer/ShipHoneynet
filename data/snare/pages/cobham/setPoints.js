/***************************************************************************
//! 
//! setPoints.js
//! 
//! define variables and functions for dispIVC,V,W and TC graphics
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
 var pdPointsCl;
 
 var ctrPointsLv;
 var ctrPointsAz;
 var ctrPointsCl;
 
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
 
 var pointCl;
 var xCounterCl = 0;
 var lastXCl = 0;
 var lastYCl = 0;
 var tCl;
 
 var opt = new jsPoint(0,70);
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
 var numGrid=Math.floor(canvasWidth/xScale);
 var unitDegYz = unitDegY;
 var firstcall=1;
 var valScale = (xScale/scaleFactor)*(-1); 
 var valScale2 = (xScale/scaleFactor2)*(-1);
 
 var offSetAz='false';
 var offSetLv='false';
 var offSetCl='false';
 var offSet='false';
 var kAz = 0;
 var kLv = 0;
 var kCl = 0;
 var ky = 0;
 var azVal=0;
 var lvVal=0;
 var clVal=0;
 var nyVal=0;
 
 var isWebAlive=true;
 var clReDraw=true;
 var isNewGraph=true;
 var pastPct = 0.2;
 var numPoint = 82;
 var arrIndex = 0;
 var pdXpoint = 0;
 
 
 if (gMode == 'dispv'){
	 unitDegYz = unitDegY2;	
	 dataBorderLimit = 7; 
 }
		
 function nextGraphics(xScaleIn){
 	 
	xScale = xScaleIn;
	numGrid=Math.floor(canvasWidth/xScale);
	firstcall=1;
	isNewGraph=true;
	valScale = (xScale/scaleFactor)*(-1); 
	valScale2 = (xScale/scaleFactor2)*(-1);
	
	cleanUpPdArrays();
	
	if (gMode=='dispivc'){
	
		   dataBorderLimit = 0.35;
		   numPoint=410*pastPct;
	       if (xScale == '25'){
	            dataBorderLimit = 0.15;
	            numPoint=160*pastPct;
	       }else if (xScale == '20'){
		       dataBorderLimit = 0.15;
		       numPoint=200*pastPct;
		   }else if (xScale == '15'){
		       dataBorderLimit = 0.20;
		       numPoint=270*pastPct;
		   }
	   
	 }else if (gMode=='dispv'){
		 
		   dataBorderLimit = 7; 
		   numPoint=410*pastPct;
		   if (xScale == '25'){
			   dataBorderLimit = 3;
			   numPoint=160*pastPct;
		   }else if (xScale == '20'){
		       dataBorderLimit = 3;
		       numPoint=200*pastPct;
		   }else if (xScale == '15'){
		       dataBorderLimit = 4;
		       numPoint=270*pastPct;
		   }
		  			
	 }else if (gMode=='dispw'){
		  
		   dataBorderLimit = 14;
		   numPoint=410*pastPct;
		   if (xScale == '25'){
		       dataBorderLimit = 6;
		       numPoint=160*pastPct;
		   }else if (xScale == '20'){
		       dataBorderLimit = 6;
		       numPoint=200*pastPct;
		   }else if (xScale == '15'){
		       dataBorderLimit = 8;
		       numPoint=270*pastPct;
		   }
		  
	 }else if (gMode=='disptc'){
		  
		   dataBorderLimit = 1.365;
		   numPoint=410*pastPct;
		   if (xScale == '25'){
		        dataBorderLimit = 0.585;
		        numPoint=160*pastPct;
		   }else if (xScale == '20'){
		    	dataBorderLimit = 0.585;
		    	numPoint=200*pastPct;
		   }else if (xScale == '15'){
		    	dataBorderLimit = 0.78;
		    	numPoint=270*pastPct;
		   }
	 }
	 
	urlParams='scale=' + xScale + '&gMode=' + gMode;
	  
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
 
 function  isSysLocked(){
	 
	var isSysLocked = false;
	if (testType != null && testType=='QuadTest'){
		isSysLocked = parent.parent.parent.isSysLocked();	  
	}else{
		isSysLocked = parent.parent.isSysLocked();  
	} 
	 
	return isSysLocked;
 } 
 
 function doOnLoad(){
 
    urlParams='scale=' + xScale + '&gMode=' + gMode;
    
    ctrPointsLv = new Array(getXDivNum());   // first set in setPointLv();
    ctrPointsAz = new Array(getXDivNum());
    ctrPointsCl = new Array(getXDivNum());
  
   	if (dataTypeSel==1){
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

 function reLoad(){
    lastXCl=0; 
    lastYLv=0;
    lastXAz=0; 
    lastYAz=0;
    
    //setAllPdPoints(20);
    initScaleNum();
    setPoints();
    eraseCanvas();
    drawAll();
 }
  
 function reLoadPastData(){
	pct=1;
    lastXCl=0; 
    lastYLv=0;
    lastXAz=0; 
    lastYAz=0;
    setAllPdPoints(100);
    eraseCanvas();
    drawAllPastData();
  }
 
  function setAllPdPoints(precent){
  
     autoRefresh(urlStatic,"^",precent);   
	 setPastDataPoints(document.getElementById('gRfrCl'),'CL'); 
     setPastDataPoints(document.getElementById('gRfrLv'),'LV');
     setPastDataPoints(document.getElementById('gRfrAz'),'AZ');
  }

  function initScaleNum(){
	  
	  autoRefresh(url,",",20);   // refresh Lv, Az, Rel and Sgl at the same time
	  
	  //rest for getting scale Num
	  xCounterCl = 0;
	  xCounterLv = 0;
	  xCounterAz = 0;
	  
	  setPointCl(); 
	  setPointLv();
	  setPointAz(); 
	  
	  //reset again for live data drawing
	  xCounterCl = 0;
	  xCounterLv = 0;
	  xCounterAz = 0;
  }
  
 function setInitPartialData(){
	  
	  pdPointsCl =  new Array(1);
	  pdPointsLv =  new Array(1);
	  pdPointsAz =  new Array(1);
	  
	  pdPointsCl[0] = new Array(0,0);
	  pdPointsLv[0] = new Array(0,0);
	  pdPointsAz[0] = new Array(0,0);
	  
	  ctrPointsLv[0] = new Array(0,0);
	  ctrPointsAz[0] = new Array(0,0);
	  ctrPointsCl[0] = new Array(0,0);
  }
 
 function cleanUpPdArrays(){
	 
	 ctrPointsLv = new Array(getXDivNum());   
	 ctrPointsAz = new Array(getXDivNum());
	 ctrPointsRel = new Array(getXDivNum());
	 
	 pdPointsLv =  new Array();
	 pdPointsAz =  new Array();
	 pdPointsCl =  new Array(); 
 }
  
  
  function drawAll(){   
	  
     drawPartialPastData();
     
     if(!isNewGraph){
	    setTimeout('redrawAll()', 2100);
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
	   lastXCl=0; 
	   lastYCl=0;
	  
	   initScaleNum();
	   setPoints();
	   eraseCanvas();
		   
	   centerPartialPastData();    
	   setTimeout('redrawAll()', 1000);    
  }
  
  function drawAllPastData(){
     drawPastData('canvasCl', getPdPointsCl(),'Pacing', 'CL', clrg, unitX, unitDegY, txtStartPtBase, baseLabel, kCl);	
     drawPastData('canvasLv', getPdPointsLv(),'Pacing', 'LV', clrp, unitX, unitDegY, txtStartPtBase, baseLabel, kLv);	
     drawPastData('canvasAz', getPdPointsAz(),'Pacing', 'AZ', clry, unitX, unitDegYz, txtStartPtBase, baseLabel, kAz);
  }

  
  function drawPartialPastData(){
	 setPdPoints(getCtrPointsCl(), 'CL');   //transfer array contents to pdPointsCl array
	 drawPastData('canvasCl', getPdPointsCl(),'Pacing', 'CL', clrg, unitX, unitDegY, txtStartPtBase, baseLabel, kCl);	
	 xCounterCl = getPdPointsCl().length;
	 
	 setPdPoints(getCtrPointsLv(), 'LV'); 
	 drawPastData('canvasLv', getPdPointsLv(),'Pacing', 'LV', clrp, unitX, unitDegY, txtStartPtBase, baseLabel, kLv);	
	 xCounterLv = getPdPointsLv().length;
	 
	 setPdPoints(getCtrPointsAz(), 'AZ'); 
	 drawPastData('canvasAz', getPdPointsAz(),'Pacing', 'AZ', clry, unitX, unitDegYz, txtStartPtBase, baseLabel, kAz);
	 xCounterAz = getPdPointsAz().length; 
  }
  
  function centerPartialPastData(){
	 xCounterCl = getCtrPointsSize(getCtrPointsCl(),'CL');
	 drawPastData('canvasCl', getCtrPointsCl(),'Pacing', 'CL', clrg, unitX, unitDegY, txtStartPtBase, baseLabel, kCl);	

	 xCounterLv = getCtrPointsSize(getCtrPointsLv(), 'LV');   // kLv and xCounterLv are reset here
	 drawPastData('canvasLv', getCtrPointsLv(),'Pacing', 'LV', clrp, unitX, unitDegY, txtStartPtBase, baseLabel, kLv);	
	
	 xCounterAz = getCtrPointsSize(getCtrPointsAz(),'AZ');
	 drawPastData('canvasAz', getCtrPointsAz(),'Pacing', 'AZ', clry, unitX, unitDegYz, txtStartPtBase, baseLabel, kAz);  
  }
		 
  
  function redrawAll(){	
	  
	 isWebAlive = true;
	  
	 redrawCl();	
	 redrawLv();
	 redrawAz();	
  }
	  
  function redrawCl(){
	  
	 if (isWebAlive){
	     autoRefresh(url,",",20);    // refresh Cl, Lv  and Az at the same time
	     
	     if (clReDraw){      // after complete first draw, redrawCl (or the one right after autoRefresh) goes one time faster than LV and AZ. So, we need a brake here.
	    	 setPointCl();    
	    	 redraw('canvasCl',clrg, getPointCl(),xCounterCl);
	    	 clReDraw = false;
	     }
		 
		 if (testType != null && testType=='QuadTest'){
			  isWebAlive = parent.parent.parent.serverAlive;	  
		 }else{
			  isWebAlive = parent.parent.serverAlive;  
		 }
	     
	     if (isWebAlive){
	    	 tCl=setTimeout('redrawCl()', 1000*pct);
	     }
     }
  } 
  
  function redrawLv(){
	  if (isWebAlive){
		  setPointLv();  
		  redraw('canvasLv',clrp, getPointLv(), xCounterLv);
		  tLv=setTimeout('redrawLv()', 1000*pct);
	 }
  } 
  
  function redrawAz(){
	  if (isWebAlive){
		  setPointAz();    
		  redraw('canvasAz',clry, getPointAz(),xCounterAz);
		  tAz=setTimeout('redrawAz()', 1000*pct);
	 }
	 clReDraw = true;
  } 
  
  function getLvRfrValue(){
	 return document.forms[0].gRfrLv.value;
  }
 
  function getAzRfrValue(){
	 return  document.forms[0].gRfrAz.value; 
  }
 
  function getClRfrValue(){
      return document.forms[0].gRfrCl.value;
  }
 
  function getPoints(){
     return points;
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
  
  function getPdPointsCl(){
     return pdPointsCl;
  }
  
  function getPointLv(){
     return pointLv;
  }
  
 function getPointAz(){
     return pointAz;
 }
  
 function getPointCl(){
     return pointCl;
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
		   		   
	   }else if (type == 'CL'){
		   				   
		   pdPointsCl = tmpArr[0];
		   ctrPointsCl = tmpArr[1];				   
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
	   }else if (type == 'CL'){
	       kCl = getBaseValue(averageVal);
	   } 
	      
	  return i;
 }


 function getCtrPointsLv(){ 
	  return ctrPointsLv;
 }

 function getCtrPointsAz(){ 
	  return ctrPointsAz;
 }

 function getCtrPointsCl(){ 
	  return ctrPointsCl;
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
         
         for (i = 1; i < valy.length - 1; i++){     // first and last elements in valy is empty string  
        	 if (valy[i].length != 0){
        		 vy = valy[i];
        	 }else{
        		 vy = 0;
        	 }
  	        pdPoints[i] = new Array(pacingRate*i*getRatio(),vy);                   
  	        sumVal = eval(vy) + sumVal;
         }
         	   
  	   averageVal = eval(sumVal / (i -1));	 
  	   
	    if (gMode=='dispv'){
			ky = 0;
			offSet='false';
		}else{    
	  	   ky = getBaseValue(averageVal);
	  	   if (Math.abs(ky) > 0){
	  		    offSet='true';
	  	   }
  	   }
    }
     
	xCounter = 0;
	xCounterRel = 0;
	xCounterLv = 0;
	xCounterAz = 0;
	
	if(gType=='CL'){
	    pdPointsCl = pdPoints;
	    kCl = ky;
	    offSetCl = offSet;
	}else if(gType=='LV'){
	   pdPointsLv = pdPoints;
	    kLv = ky;
	    offSetLv = offSet;
	}else if(gType=='AZ'){
		pdPointsAz = pdPoints;
	    kAz = ky;
	    offSetAz = offSet;
	}else{
	   pdPointsX = pdPoints;
	}
	
	return;
 }
	 
 function setPoints(){
       
	 points = new Array();
	 xCounter = 0;
	 var valx;
	 var tmpIndex = 0;
	           
	
     for (i = xCounter; i< getXDivNum(); i++){
 	    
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
	xCounterCl = 0;
	xCounterLv = 0;
	xCounterAz = 0;
	
	return;
 }

 function setPointCl(){
	  
     pair = new Array();
    
     if(xCounterCl < getXDivNum()){
  	   
		 clVal = getClRfrValue();
		 
         if (xCounterCl==0){
        	 if (gMode=='dispv'){
        		 kCl = 0;
        		 offSetCl='false';
        	 }else{              	 
	        	 kCl = getBaseValue(clVal);
				 if (Math.abs(kCl) > 0){
					 offSetCl='true';
				 }
			 }
		 }
		
         pair[0] = pct*pacingRate*xCounterCl*getRatio(); 
         pair[1] = scaleValue(kCl, offSetCl, clVal, dataBorderLimit, valScale);
		 pointCl = new jsPoint(eval(pair[0]),eval(pair[1]));
		 ctrPointsCl[xCounterCl] = new Array(pair[0],clVal);
		 
		 xCounterCl++;
		 lastXCl=pair[0];
		 				 
		 if (getXDivNum() == xCounterCl){ 
		    xCounterCl = 0;
		 }
    }	

    return;
 }

 
 function setPointLv(){

     pair = new Array();
   
     if (xCounterLv < getXDivNum()){
        
	   lvVal = getLvRfrValue();
	   
       if (xCounterLv==0){
    	   if (gMode=='dispv'){
      		 kLv = 0;
      		offSetLv='false';
      	 }else{  
	      	 kLv = getBaseValue(lvVal);
	  		 if (Math.abs(kLv) > 0){
	  			 offSetLv='true';
	  		 }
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
        	  if (gMode=='dispv'){
         		 kAz = 0;
         		 offSetAz='false';
         	 }else{  
	        	 kAz = getBaseValue(azVal);
	 			 if (Math.abs(kAz) > 0){
	 				 offSetAz='true';
	 			 }
 			 }
 		  }
         
          pair[0] = pct*pacingRate*xCounterAz*getRatio();	
          pair[1] = scaleValue(kAz, offSetAz, azVal, dataBorderLimit, valScale2);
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
   
  function drawPastData(canvas, pdPoints, textX, textY, dotClr, unitX, unitY, txtStartPtBase, textB, scaleK){
        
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
      
      if (textY=='CL'){
    	  txtClrB = clrg;
    	  offset = offSetCl;
      }else  if (textY=='LV'){
    	  txtClrB = clrp;
    	  offset = offSetLv;
      }else  if (textY=='AZ'){
    	  gr.drawText(dTextX, txtStartPtX,txtfont,txtClr,txtAreaLen,'left'); 
    	  txtClrB = clry;
    	  offset = offSetAz;
      }
      
	  gr.drawText(dTextY, txtStartPtY,txtfont,txtClr,txtAreaLen,'left');
   	  gr.drawText(dTextB, txtStartPtBase,txtfont,txtClrB,txtAreaLen,'left');
      gr.drawCurve(pen,getPoints(),0); 
	
	  for (i=0; i < pdPoints.length; i++){
		  	    
		 //re-scale plotted point based on scaleK which may be different than the one for last draw
		 try{
			 px = pdPoints[i][0];
		 }catch(e){
			 //alert(e);
		 }
		 
         if (textY=='AZ'){
        	 try{
			     py = scaleValue(scaleK, offset, pdPoints[i][1], dataBorderLimit, valScale2);
        	 }catch(e){
				// alert(e);
			 }
		 }else{
			 try{
		         py = scaleValue(scaleK, offset, pdPoints[i][1], dataBorderLimit, valScale);
			 }catch(e){
				// alert(e);
			 }
		 }
	         
	     if (px != null && py != null){
			 gr.fillCircle(dotClr,new jsPoint(eval(px),eval(py)),dotSize);  
		 }    
      }
   }
 
  function redraw(canvas, clr, point, xCounter){    // xCounter is not used here but if it is not passed in, redraw does not work
  		    		  
     var canv = document.getElementById(canvas); 
     var grOld = new jsGraphics(canv); 	 
     
     grOld.setOrigin(opt);
     grOld.fillCircle(clr,point,dotSize);
   
      if (xCounter == 0){	 
    	  
    	 clReDraw=true; 
    	 isWebAlive=false;
         isNewGraph=false;
    	 
         grOld.clear();
         grOld=null;
         firstcall=1;
    
         eraseCanvas();
         reLoad();
     }
  } 
  
  function autoRefresh(url, seperator, percent){
	  		  
	  if (!isWebAlive){	
		   return false;
	  }   

	  var xmlhttp = parent.parent.getAjaxReqObj();	        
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
	        
	        if (response != null){	     
	           response = response.split(seperator);    
	   	       document.getElementById('gRfrAz').value = response[0];	
               document.getElementById('gRfrLv').value = response[1];
               document.getElementById('gRfrCl').value = response[2]; 
               //data set in the order  of AZ, EL and CL that are spectified at ComposeGraphDataParams() of ControlLoop.c and util.c              
            }
    	    	
        }else{    	
        	
            xmlhttp.abort();
            if (testType != null && testType == 'AZTest' ){
            	parent.noRspsCount++;
            }else{
            	parent.parent.noRspsCount++;
            }
            
 		    if (firstcall==1){
 		       firstcall=0;
 		    }else{
               stopXmlHttpReq();
            }
 		    
        }
        
        firstcall=0;
     }
      
      
 	 if (response == null || response.length == 0){   
 		 isWebAlive = false;
     } 
      
  }
  
  function eraseCanvas(){
  
    var canvCl = document.getElementById('canvasCl'); 
	var grOldCl = new jsGraphics(canvCl);
	grOldCl.clear();
	grOldCl=null;
	clearTimeout(tCl); 
  
    var canvLv = document.getElementById('canvasLv'); 
	var grOldLv = new jsGraphics(canvLv);
	grOldLv.clear();
	grOldLv=null; 
	clearTimeout(tLv);
	
	var canvAz = document.getElementById('canvasAz'); 
	var grOldAz = new jsGraphics(canvAz);
	grOldAz.clear();
	grOldAZ=null; 
	clearTimeout(tAz);
	
 }
 
 function stopXmlHttpReq(){
      clearTimeout(tCl); 
	  clearTimeout(tLv);
	  clearTimeout(tAz);
 }
 
 
 
	 
  

