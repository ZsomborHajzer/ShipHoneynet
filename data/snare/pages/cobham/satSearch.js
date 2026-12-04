/***************************************************************************
//! 
//! satSearch.js
//! 
//! define variables and functions for satellite searching and edit
//!
//! author: Fwu
//!
//! created: 2/3/2011
//! last updated: 11/21/2012
//! 
//! Copyright Notice
//! All Rights Reserved. The information contained in this document is proprietary to
//! Sea Tel, Inc. This document may not be reproduced or distributed in any form
//! without prior consent of Sea Tel, Inc.  
//! Copyright � 2011 Sea Tel, Inc is doing business as Cobham SATCOM.  
***************************************************************************/
 
 function populateSearchParams(fInd){
  
     var funcName = 'startSearch()';
     var tmp;
     
	 if (fInd == 2){
	    funcName = 'startTarget()';
	 }else if(fInd == 3){
	    funcName = 'startSatConfig()';
	 }
  
     var url='cgi-bin/getSearchParams?fname=' + funcName;
	 var d = document.getElementById('satNameList');
	 var xmlhttp = parent.getAjaxReqObj();
  
     xmlhttp.open('GET',url,false);
     xmlhttp.send(null);
      
     if (xmlhttp.readyState == 4) {   
        if (xmlhttp.status==200){ 	        
	          d.innerHTML = parent.trimLeadingBlankElements(xmlhttp.responseText);
    	}else{ 
    		  xmlhttp.abort();
        } 
     }
  }
 
  
  function populateSearchParams(){
  
     var url='cgi-bin/getSearchParams';
	 var xmlhttp = parent.getAjaxReqObj();
	 var tmp;
  
     xmlhttp.open('GET',url,false);
     xmlhttp.send(null);
      
     if (xmlhttp.readyState == 4) {   
         if (xmlhttp.status==200){ 
        	 document.getElementById('satLongtNamesSel').value = parent.trimLeadingBlankElements(xmlhttp.responseText,'|');
			  
    	 }else{ 
    		  xmlhttp.abort();
        } 
     }
  }
  
  function populateDropList(fInd){
  
      var funcName = 'startSearch()';
	  if (fInd == 2){
	    funcName = 'startTarget()';
	  }else if(fInd == 3){
	    funcName = 'startSatConfig()'; 
	  }
	  
      var nameStr = document.getElementById('satLongtNamesSel').value;    
	  var longtNames = nameStr.split(";");
	  var dropListHtml = "<table class='tb'><tr><td align='left' colspan='5'><h3>Satellite Selection</h3></td></tr>";
	  dropListHtml+="<tr><td>&nbsp;&nbsp;&nbsp;&nbsp;</td><td align='left' colspan='1'>";
	  dropListHtml+="<SELECT id='satname' name='satname' size='1' onchange='";
	  dropListHtml+=funcName;
	  dropListHtml+=";'>"; 
	  dropListHtml+="<OPTION>Select Satellite</OPTION>";
  
	  longtNames.sort();
	  
	  for (i=0; i < longtNames.length; i++){
	     var pairLongtNm = longtNames[i].split("^");
		 if (pairLongtNm != null && pairLongtNm[1] != null && pairLongtNm[1].length > 3){
    	     dropListHtml+="<OPTION value='";
    		 dropListHtml+=longtNames[i];
    		 dropListHtml+="'>";
    		 dropListHtml+=pairLongtNm[0];
    		 dropListHtml+="</OPTION>"; 
		 }
	  } 

 	 dropListHtml+="</SELECT></td>";
 	 dropListHtml+="<td>&nbsp;&nbsp;&nbsp;&nbsp;</td></tr></table>"; 
	  
	 var d = document.getElementById('satNameList');
	 d.innerHTML = dropListHtml;  
  }
  
  function loadSelSatCurrent(urlParams){
		 
	 var spattern = 'INCLINED'; 
	 var url='cgi-bin/getSatParams';
	 var xmlhttp = parent.getAjaxReqObj();
	 
	 xmlhttp.open('GET',url.concat(urlParams),false);
	 xmlhttp.send(null);
		 
  	 if (xmlhttp.readyState == 4) {   
  	    if (xmlhttp.status==200){ 
  	    	spattern = parent.trimLeadingBlankElements(xmlhttp.responseText);
  	    }else{ 
  		    xmlhttp.abort();   
  		    
  	    }
    
  	    return spattern;
  	 }
 }
  
 

  
