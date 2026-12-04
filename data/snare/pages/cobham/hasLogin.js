/***************************************************************************
//! 
//! hasLogin.js
//! 
//! define variables and functions for common usage
//!
//! author: Fwu
//!
//! created: 8/16/2012
//! last update: 12/4/2012
//! 
//! Copyright Notice
//! All Rights Reserved. The information contained in this document is proprietary to
//! Sea Tel, Inc. This document may not be reproduced or distributed in any form
//! without prior consent of Sea Tel, Inc.  
//! Copyright � 2011 Sea Tel, Inc is doing business as Cobham SATCOM.  
***************************************************************************/

 var isLogin;
 var otherLogin;
 var ipLogin;
 var callCt = 0;

function hasLogin(frSubMnu){

    var succLogin = true;

    if ((isLogin == null || isLogin.length == 0) && (otherLogin == null || otherLogin.lenth == 0) ){
    	
    	var userLogInfoStr = getUserLogInfo();
    	var userLogInfo = userLogInfoStr.split('^');
    	isLogin = userLogInfo[0];
    	otherLogin = userLogInfo[1];
    	ipLogin = userLogInfo[2];	
    }
    
    if (parent.popWin != null){
      parent.popWin.close();
    }
    
  	if (isLogin != 'true'){ 
  	   succLogin = false;
  	}else if (otherLogin == 'true'){
  	   succLogin = false;
  	   parent.logout();   // force the logged-in user to logout so that last-login user would be the current login user
  	   alert(ipLogin + ' logged in. The system takes steps to make your login as precedence.  Please try to login now'); 
  	}
   
	if (!succLogin){
	   if (frSubMnu != null && frSubMnu == 1){
		   parent.parent.window.location.href='Login.html';
	   }else{
		   parent.window.location.href='Login.html';
	   }
	      
	}
	
	return succLogin;

} 
