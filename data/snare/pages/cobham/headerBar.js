/***************************************************************************
//! 
//! headerBar.js
//! 
//! define variables and functions for Header Status
//!
//! author: Fwu
//!
//! created: 4/14/2011
//! last updated: 6/5/2013
//! 
//! Copyright Notice
//! All Rights Reserved. The information contained in this document is proprietary to
//! Sea Tel, Inc. This document may not be reproduced or distributed in any form
//! without prior consent of Sea Tel, Inc.  
//! Copyright © 2011 Sea Tel, Inc is doing business as Cobham SATCOM.  
***************************************************************************/

    var t=0;
    var w;
    
    var modemStatus,statusDesc,statusDesc2,tracking,targeting,searching,slowscan,disconnected,ini,txmute,modemlock,clrImgCode,clrImg2,modemImg,spairs,ledtarget,ledtrack,ledsearch,ledinit,errors,errnum,statuVals;
    
    function startHeadBarStatus(){
    	if (parent.serverAlive){	  
    	    if(typeof(Worker)!=="undefined") {
                w = new Worker('js/refreshHeaderWorker.js');
                
                if ( w != undefined ) {
                    w.addEventListener( 'message', function (msg) { showHeadBarStatus(msg);}, false);
                    
                    w.postMessage('');
                }
                else {
                    t=setInterval(function() { showHeadBarStatus_Default(); }, 1000);  
                }
            } // if typeof(Worker)
            else { 		    
                t=setInterval(function() { showHeadBarStatus_Default(); }, 1000);  
            } 
    	}	// if parent.serverAlive
    } // end startHeadBarStatus
  
    function resetDefault(){
    	
    	modemStatus = 'Unlocked';
        statusDesc = ' Traking off';
        statusDesc2 = ' Normal';
        tracking = 'OFF';
        targeting = 'OFF';
        searching = 'OFF';
        slowscan = 'OFF';
        disconnected = 'OFF';
        ini = 'OFF';
        txmute = 'OFF';
        modemlock = 'OFF';
        clrImgCode = 'grn';
        clrImg2;
        modemImg; 
        spairs;
        ledtarget;
    	ledtrack;
    	ledsearch;	
        ledinit;
        errors;
        errnum = '-1';
        
    }
	
	function showHeadBarStatus_Default() {
	    statuVals = parent.getStatus();
 
        showHeadBarStatus(statuVals);
	}
	
    function showHeadBarStatus(msg){
  
      resetDefault();
      
      if ( msg && msg.data ) {
        statuVals = msg.data;  
        parent.statuVals = msg.data;
        if ( statuVals != null ) {
            parent.reqCount++;
            if (parent.reqCount > 86400) {
                parent.reqCount = 0; //reset reqCounter each day
            }
        }
        else {
            if (statuVals == null || statuVals.length == 0){   // web server is down or rebooting
              parent.serverAlive=false;      
              parent.noRspsCount = 0;
              parent.showServerDown();
           }
        }
        parent.serverAlive = true;
      }

      if(statuVals != null){

        spairs = statuVals.split(';');
        
	    for (i=0; i<spairs.length; i++){
           
           var pairStr = spairs[i];   
           var pair = pairStr.split('=');
           
           if (pair[0] == 'tr'){
		      tracking = pair[1];
		   }else if (pair[0] == 'tar'){
		      targeting = pair[1];
		   }else if (pair[0] == 'sr'){
			  searching = pair[1];
		   }else if (pair[0] == 'ss'){
			  slowscan = pair[1];	  
		   }else if (pair[0] == 'ltar'){
	      	  ledtarget = pair[1];
	       }else if (pair[0] == 'ltr'){
	      	  ledtrack = pair[1];
	       }else if (pair[0] == 'lsr'){
	      	  ledsearch = pair[1];		  
	       }else if (pair[0] == 'lini'){
	      	  ledinit = pair[1];  
		   }else if (pair[0] == 'ini'){
			  ini = pair[1];
		   }else if (pair[0] == 'dc'){
			  disconnected = pair[1];
		   }else if (pair[0] == 'txm'){
			  txmute = pair[1];
		   }else if (pair[0] == 'ml'){
			  modemlock = pair[1];	   
      	   }else if (pair[0] == 'er'){
  		      errors = pair[1];  
		   }
           
	     }
	  }
   
   
      // status group 1:
      if (disconnected=='ON'){
    	  statusDesc = ' Disconnected';
    	  clrImgCode = 'disconn';   
	  }else  if (ini == 'ON'){
	      statusDesc = ' Initializing';
	      clrImgCode = getImageColor(ledinit); 
	  }else if (targeting == 'ON'){
	      statusDesc = ' Targeting';
	      clrImgCode = getImageColor(ledtarget); 
	  }else if (searching.indexOf('ON') != -1){
	      statusDesc = ' Searching';
	      clrImgCode = getImageColor(ledsearch);
      }else if (tracking.indexOf('ON') != -1){
	      statusDesc = ' Tracking';
	      clrImgCode = getImageColor(ledtrack); 
	  }else{
		  statusDesc = ' Tracking off';
		  clrImgCode = getImageColor(ledtrack); 
	  }
      
      // status group 2:
      errnum = getErrorNum(errors);
      
      if (errnum=='1001'){
    	  statusDesc2 = ' Stability Limit';
    	  clrImg2 = getRedledSrc();  
      }else if (errnum=='1030'){
    	  statusDesc2 = ' Blocked';
    	  clrImg2 = getRedpulseledSrc();  
      }else  if (errnum=='1029'){
	      statusDesc2 = ' Appr Blockage';
	      clrImg2 = getYlwpulseledSrc();     
	  }else if (slowscan.indexOf('ON') != -1){
	      statusDesc2 = ' Slow scan';
	      clrImg2 = getGrnledSrc();  
	  }else if (txmute.indexOf('ON') != -1){
	      statusDesc2 = ' Tx Mute';
	      clrImg2 = getRedledSrc(); 
	  } else if (txmute.indexOf('THRESHOLD') != -1){
	       statusDesc2 = ' Tx Mute';
	       clrImg2 = getYlwpulseledSrc();
	  }else{
		  statusDesc2 = ' Tx Enabled';
		  clrImg2 = getGrnledSrc();
	  }
	  
	  if (modemlock.indexOf('ON') != -1){
		  modemImg = getGrnledSrc();  
		  modemStatus = 'Locked';
	  }else{
		  modemImg = getRedledSrc(); 
		  modemStatus = 'Unlocked';
	  }
		
	  writeStatusDesc(getImgSrcByClrCode(clrImgCode), statusDesc, clrImg2, statusDesc2, modemImg, modemStatus); 
	  
	  /*
	  if (parent.serverAlive){	    
	     t=setTimeout('showHeadBarStatus()', 1000);
	  }
	  */  
   }
  		
    function getErrorNum(errors){
 	   
 	   var errnum = '-1';
 	   
 	   // warning blockage zone and stability limit
 	   if (errors != null){
 						    
 		    var errorNums = errors.split('|');
 	        	       
 		    for (i = 0; i < errorNums.length; i++){
 					
 					   errnum = errorNums[i];
 					
 				   	   if (errnum == '1001'){
 				   		  break;
 				   	   }
 				   	   
 				       if (errnum == '1030'){    // no need to find out any error number that is greater then 1030
 				   		  break;
 				   	   }
 				       
 				       if (errnum == '1029'){    // no need to find out any error number that is greater then 1030
  				   		  break;
  				   	   }
 				   	   
 				   	   //Display status in the order below but errors come in the order from small to large errNum
 				   	   //Error  1001: Stability Limit
 				   	   //       1030: Antenna within a Programmed Blocking zone
 				   	   //       1029: Antenna about to Enter a Programmed Block Zone
 				   	   // return errnum right way  if 1001 exists
 				   	   // return errnum for 1029 and 1030 in the order of from small to large. If both exist, return larger one		    
 			 }

 	   }
 	   
 	   return errnum;
 	   
   }  
    
   function writeStatusDesc(clrdotimg, statusDesc, clrdotimg2, statusDesc2, modemdotimg, modemStatus){
	   	   
     var barStatusHtml = "<table CELLPADDING='0' CELLSPACING='0' style='color:#FFFFFF; background-color: #16a6d0; font-family: Tahoma; font-size:17px'>";
     barStatusHtml+="	<tr><td width='5%' valign='bottom'>&nbsp;</td>";
     barStatusHtml+="		<td width='25%' align='right' valign='bottom'><p class='headbarlg'>Status</p> </td>";       
     barStatusHtml+="		<td width='5%' valign='bottom'>&nbsp;</td>";
     barStatusHtml+="		<td width='45%' colspan='4' align='left' valign='bottom'><img id='clrdotimg' src='" + clrdotimg + "' /><font color='#FFFFFF'>" + statusDesc + "</font></td>";
     barStatusHtml+="    </tr>";
     barStatusHtml+="	<tr><td width='5%' valign='bottom'>&nbsp;</td>";
     barStatusHtml+="		<td width='25%' align='right' valign='bottom'><p class='headbarlg'>&nbsp;</p> </td>";       
     barStatusHtml+="		<td width='5%' valign='bottom'>&nbsp;</td>";
     barStatusHtml+="		<td width='45%' colspan='4' align='left' valign='bottom'><img id='clrdotimg' src='" + clrdotimg2 + "' /><font color='#FFFFFF'>" + statusDesc2 + "</font></td>";
     barStatusHtml+="    </tr>";
     barStatusHtml+="    <tr><td width='5%' valign='bottom'>&nbsp;</td>";
     barStatusHtml+="		<td width='25%' align='right' valign='bottom'><p class='headbarlg'>Modem</p> </td>";       
     barStatusHtml+="		<td width='5%' valign='bottom'>&nbsp;</td>";
     barStatusHtml+="		<td width='45%' colspan='4' align='left' valign='bottom'><img id='modemdotimg' src='" + modemdotimg + "' /><font color='#FFFFFF'>&nbsp;" + modemStatus + "</font></td>";
     barStatusHtml+="    </tr>";
     barStatusHtml+="   </table>";
     
	 var d = document.getElementById('barStatus');
	 d.innerHTML = barStatusHtml;  
   }	
   
   
   function getImageColor(leds){
	   
	 var img='gry';
	
	 if (leds != null && leds != "" ){
		   
	    var ledstr = leds.split(",");  //type -ledstr[0],  color - ledstr[1]; state - ledstr[2].   //state: 1- eFlashing, 0 - eSolid
	   
        if(ledstr[1]=='4'){ 
    	    img='gry';
	    }else if(ledstr[1]=='0'){ 
	    	img='red';
	    	if (ledstr[2]=='1'){
	    	  img='redpulse';	    	  
	    	}
	    }else if(ledstr[1]=='3'){ 
	    	img='grn';
	    	if (ledstr[2]=='1'){
	    	   img='grnpulse';	    	   
	    	}
	    	
	    }else if(ledstr[1]=='1'){ 
	    	img='org';
	    	if (ledstr[2]=='1'){
	    	  img='orgpulse';  	  
	    	}  
	    }else if(ledstr[1]=='2'){ 
	    	img='ylw';
	    	if (ledstr[2]=='1'){
	    	  img='ylwpulse';  	  
	    	}
	    }
     }
	 
	 return img;
  }
  
  function cleanupBar()
  {
    if ( w != null && w != undefined && w.terminate) {
        w.terminate(); 
        w = null;
    }
  }
		
