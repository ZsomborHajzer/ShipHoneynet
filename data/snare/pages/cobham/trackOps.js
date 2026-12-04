/***************************************************************************POST
//! 
//! trackOps.js
//! 
//! define variables and functions for turning track and balance mode ON/OFF
//!
//! author: Fwu
//!
//! created: 2/21/2012
//! last updated: 6/1/2012
//! 
//! Copyright Notice
//! All Rights Reserved. The information contained in this document is proprietary to
//! Sea Tel, Inc. This document may not be reproduced or distributed in any form
//! without prior consent of Sea Tel, Inc.  
//! Copyright � 2011 Sea Tel, Inc is doing business as Cobham SATCOM.  
//***************************************************************************/

function submitTrackOps(type){
	
	 var tracking = 'OFF';
	 if (type == 25){
		  tracking = 'ON'; 
	 }
	 submitOps(type, 'tracking', tracking);		
}


function submitOps(type, paraName, paraVal){
 	 
     var url='cgi-bin/setAntParams';
	 var futdate = new Date();
	 var sTime = futdate.getTime();
	 var curTime = 0;
	 var diff = 0;
	 var tracking = 'OFF';
	 var isAlive = true;
	 
	 try{
		 isAlive =  parent.serverAlive;
		 if (!isAlive){	
		    alert(parent.serverDnMsg); 
		    return false;
		 }
	 }catch(e){
		 isAlive =  parent.parent.serverAlive; 
		 if (!isAlive){	
			    alert(parent.parent.serverDnMsg); 
			    return false;
	     } 
	 }
	 
	 if (type == 25){
		  tracking = 'ON'; 
	 }
	
	 var urlParams='type='.concat(type).concat('&target=NEW').concat('&').concat(paraName).concat('=').concat(paraVal);
	 var xmlhttp;
	 try{
		 xmlhttp = getAjaxReqObj();
	 }catch(e){
		 xmlhttp = parent.getAjaxReqObj();
	 }
	
	 try{
		 goShowHideSubmit(0); 
	 }catch(e){
		 goParentShowHideSubmit(0); 
	 }
	  
     xmlhttp.open('POST.html',url, false);
     xmlhttp.setRequestHeader("Content-type","application/x-www-form-urlencoded");
     
     try{
    	 xmlhttp.send(urlParams);
     }catch(e){
    	 //Chrome https may get exception, but the command has been sent to system before come to here
     }
     
     if (xmlhttp.readyState == 4 && xmlhttp.status==200) {   
  
           var errMsg=null;
           try{
        	   errMsg = trimLeadingBlankElements(xmlhttp.responseText);
           }catch(e){
        	   errMsg = parent.trimLeadingBlankElements(xmlhttp.responseText);
           }
    	   
		   if (errMsg != null && errMsg=='goLogin'){
			   alert('Login first please');
			   parent.parent.location.href='Login.html';
		   }else{			  
				futdate = new Date();
		    	curTime = futdate.getTime();
		    	diff = curTime - sTime;
		    	
		    	if (isNaN(diff) || diff < 4000){    // diff could be NaN with https			
		    		
		    		try{
		    			setTimeout('goShowHideSubmit(0)', 4000);
		            }catch(e){
		            	setTimeout('goParentShowHideSubmit(0)', 4000);
		            }    
		    		 
		    	}else{		
		    		try{			 
		    			 showHideSubmit(0,progLayer);  
		    		}catch(e){
		    			 parent.showHideSubmit(0,progLayer);  
		    		}
		    	}   
		   }	           	   
        }else{
        	//when https responses slowly 
    		try{
    			setTimeout('goShowHideSubmit(0)', 4000);
            }catch(e){
            	setTimeout('goParentShowHideSubmit(0)', 4000);
            }    
        
		    xmlhttp.abort();
       }
  }

 function goShowHideSubmit(id){
	 showHideSubmit(id,getProgLayerObj());
 }
 
 function goParentShowHideSubmit(id){
	 parent.showHideSubmit(id,getProgLayerObj());
 }
 
 function getProgLayerObj(){
	 return document.getElementById('submitprog');
 }


 