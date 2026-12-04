/***************************************************************************
//! 
//! preloadImg.js
//! 
//! define variables and functions for preload images
//!
//! author: Fwu
//!
//! created: 3/5/2012
//! last updated: 3/5/2012
//! 
//! Copyright Notice
//! All Rights Reserved. The information contained in this document is proprietary to
//! Sea Tel, Inc. This document may not be reproduced or distributed in any form
//! without prior consent of Sea Tel, Inc.  
//! Copyright © 2011 Sea Tel, Inc is doing business as Cobham SATCOM.  
***************************************************************************/

var redled; 
var grnled; 
var gryled;
var ylwled;
var grnpulseled;
var redpulseled;
var ylwpulseled;

var xIconImg;
var bIconImg;
var lockImg;
var unlockImg;
  
function loadImages(){
    	
	if (document.images){
		
		redled = new Image(); 
		grnled = new Image(); 
		gryled = new Image();
		orgled = new Image();
		ylwled = new Image();
		
		grnpulseled = new Image();
		redpulseled = new Image();
		orgpulseled = new Image();
		ylwpulseled = new Image();
		
		xIconImg = new Image();
		bIconImg = new Image();
		lockImg = new Image();
		unlockImg = new Image();
		
		redled.src='image/red.gif'; 
		grnled.src='image/grn.gif';
		gryled.src='image/gry.gif';
		orgled.src='image/org.gif'; 
		ylwled.src='image/ylw.gif'; 
		grnpulseled.src='image/grnpulse.gif';
		redpulseled.src='image/redpulse.gif'; 
		orgpulseled.src='image/orgpulse.gif';
		ylwpulseled.src='image/ylwpulse.gif';
		
		xIconImg.src='image/cross_icon.png';
		bIconImg.src='image/blank_icon.png';	
		lockImg.src='image/lock.jpg';
		unlockImg.src='image/unlock.jpg';	
	 }
}

function getImgSrcByClrCode(clrImgCode){
	   
	var clrImg = getGryledSrc();
	   
	if (clrImgCode=='red'){
		clrImg = getRedledSrc();
	}else if (clrImgCode=='grn'){
		clrImg = getGrnledSrc();
	}else if (clrImgCode=='ylw'){
		clrImg = getYlwledSrc();
	}else if (clrImgCode=='org'){
		clrImg = getOrgledSrc();
	}else if (clrImgCode=='gry'){
	    clrImg = getGryledSrc();
	}else if (clrImgCode=='redpulse' || clrImgCode=='disconn'){
		clrImg = getRedpulseledSrc();  
	}else if (clrImgCode=='ylwpulse'){
		clrImg = getYlwpulseledSrc();
	}else if (clrImgCode=='orgpulse'){
		clrImg = getOrgpulseledSrc();
	}else if (clrImgCode=='grnpulse'){
		clrImg = getGrnpulseledSrc();	  
    }
	  
	return clrImg;
	   
 }

function getRedledSrc(){
	return redled.src; 
}

function getGrnledSrc(){
	return grnled.src; 
}

function getGryledSrc(){
	return gryled.src; 
}

function getYlwledSrc(){
	return ylwled.src; 
}

function getOrgledSrc(){
	return orgled.src; 
}

function getGrnpulseledSrc(){
	return grnpulseled.src; 
}

function getRedpulseledSrc(){
	return redpulseled.src; 
}

function getYlwpulseledSrc(){
	return ylwpulseled.src; 
}

function getOrgpulseledSrc(){
	return orgpulseled.src; 
}

function getXiconSrc(){
	return xIconImg.src; 
}

function getBiconSrc(){
	return bIconImg.src; 
}

function getLockerSrc(){
	return lockImg.src; 
}

function getUnlockerSrc(){
	return unlockImg.src; 
}