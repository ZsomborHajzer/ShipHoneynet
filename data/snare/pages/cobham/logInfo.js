/***************************************************************************GET
//! 
//! logInfo.js
//! 
//! define varibales and functions for get log information and sorting the table
//!
//! author: Fwu
//!
//! created: 2/24/2011
//! last updated: 3/27/2013
//! 
//! Copyright Notice
//! All Rights Reserved. The information contained in this document is proprietary to
//! Sea Tel, Inc. This document may not be reproduced or distributed in any form
//! without prior consent of Sea Tel, Inc.  
//! Copyright � 2011 Sea Tel, Inc is doing business as Cobham SATCOM.  
***************************************************************************/
  
  var selDtVal='';
  var selTypeVal='';

  function init(){  
      if(window.name=="testspace"){
		   showWaitTest();
      }else{
		   showWaiting();
	  }
  }
  
  function showWaiting(){
	  showStatusMsg();
	  setTimeout('showTodayAll()', 100);
  }
  
  function showWaitTest(){
	  showStatusMsg();
	  setTimeout('showTodayTestLog()', 100);
  }

  function showWaitQuery(){
	
	  showStatusMsg();
	  setTimeout('queryLogInfo()', 100);
  }
  
  function showTodayAll(){	  
	  
      selTypeVal='All';
	  selDtVal='0';
	  queryLogInfo();
  }
  
  function showTodayTestLog(){
	  	  
	  selTypeVal='Test';
	  selDtVal='0';
	  parent.parent.markClicked(document.logform.infoType, selTypeVal);
	  queryLogInfo();
  }
  
  function showStatusMsg(){	
	  	 	
      var iFrame = document.getElementById('viewspace'); 
      var iFrameDoc = iFrame.contentWindow.document;
	  iFrameDoc.open();
	  iFrameDoc.write("<br><br><br><br><br><h2 align='center'>Retrieving log data.........Please wait</h2>");
      iFrameDoc.close();
      
      if(parent.parent.isFF()){
    	  goParentShowHideSubmit(0);
      }
      
  }
  
  function hideStatusMsg(){	
	  
	  var iFrame = document.getElementById('viewspace'); 
      var iFrameDoc = iFrame.contentWindow.document;
	  iFrameDoc.open();
	  iFrameDoc.write("");
      iFrameDoc.close();
      
      if(parent.parent.isFF()){
         goParentShowHideSubmit(0);
      }
  }
  
  
  function queryLogInfo(){
	  	  
	 var isIEStr = 'false';
     var isIE = parent.parent.isIE();
     if (isIE){
    	 isIEStr = 'true';
     }
     
     var urlStr='cgi-bin/logInfoQuery';
	 var urlParams='?selType='.concat(selTypeVal).concat('&selDt=').concat(selDtVal).concat('&filterDt=').concat(getFilterDate(selDtVal)).concat('&endDt=').concat(getEndDate(selDtVal)).concat('&isIE=').concat(isIEStr);
	 var xmlhttp = parent.parent.getAjaxReqObj();
	 
	 if (!parent.parent.serverAlive){	
		   alert(parent.parent.serverDnMsg); 
		   return false;
	 }   
    
     xmlhttp.open('GET',urlStr,false);
     xmlhttp.send(null);
      
     if (xmlhttp.readyState == 4) {   
        if (xmlhttp.status==200){ 
        	
        	  hideStatusMsg();
        	 
    	      var iFrame = document.getElementById('viewspace'); 
              var iFrameDoc = iFrame.contentWindow.document;
			  iFrameDoc.open();		  
			  iFrameDoc.write(xmlhttp.responseText);
              iFrameDoc.close();
              
    	}else{ 
    		  stopXmlHttpReq();
    		  xmlhttp.abort();
    		  parent.parent.noRspsCount++;
        } 
     }
	 
     if (isIE){
	    sortTable();   
	 }  
  }
  
  
  function sortTable(){
 
     var iFrame = document.getElementById('viewspace'); 
     var iFrameDoc = iFrame.contentWindow.document;
     var tb = window.frames['viewspace'].document.getElementById('logTable');
     
     $(iFrameDoc).ready(function(){
	    $(tb).tablesorter( {
		   //headers: { 0: { sorter:'isoDate' } },
	       headers: { 0: { sorter:'text' } },
		   sortList:[[1,0]]
	    } );
	 });
  }
  
  
  function getFilterDate(selDt){
  
     var m_names = new Array("01","02","03","04","05","06","07","08","09","10","11","12");
     var d = new Date();
     var filteradj = d.getTime() - (selDt*24*3600*1000);
     d.setTime(filteradj);

     var curr_date = d.getUTCDate();
     var curr_month = d.getUTCMonth();
     var curr_year = d.getUTCFullYear();
     
     if(curr_date < 10){
     	 curr_date="0".concat(curr_date);
     }   
     
	 return m_names[curr_month] + "-" + curr_date + "-" + curr_year;
	
  }
  
  function getEndDate(selDt){
	  
	     var m_names = new Array("01","02","03","04","05","06","07","08","09","10","11","12");
	     var d = new Date();
	     var filteradj = d.getTime() - (selDt*24*3600*1000);
	     d.setTime(filteradj);

	     var curr_date = d.getUTCDate();
	     var curr_month = d.getUTCMonth();
	     var curr_year = d.getUTCFullYear();
	     
	     if(curr_date < 10){
	     	 curr_date="0".concat(curr_date);
	     }   
	     
		 return curr_year + m_names[curr_month] + curr_date;
  }
  
  function goParentShowHideSubmit(id){
	   parent.showHideSubmit(id,getProgLayerObj());
  }
	 
  function getProgLayerObj(){
	  return document.getElementById('submitprog');
  }
  
  
 

  function onKeyDown() {  
      var pressedKey = String.fromCharCode(event.keyCode).toLowerCase();   
	   if (event.ctrlKey && (pressedKey == "c" || pressedKey == "v")) {   
	       event.returnValue = false;  
	    } 
  } 

  function viewlog(){
     var selType = document.logform.infoType;
	  if (selType != null){
 	    for (i=0; i<selType.length; i++) {
          if (selType[i].checked==true){
             selTypeVal = selType[i].value;
			  break;
          }
       }
	  }
	  
	  setSelDate();	 
	  showWaitQuery();
  }

  function getSelChgDate(){
	  viewlog();
	  setSelDate();	
  }
 
  function setSelDate(){
     var selDt = document.logform.dateRange;
	  if (selDt != null){
 	    for (i=0; i<selDt.length; i++) {
          if (selDt[i].checked==true){
             selDtVal = selDt[i].value;
			  break;
          }
       }
	  }  	  
  }