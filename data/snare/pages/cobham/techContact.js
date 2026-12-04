/***************************************************************************
//! 
//! techContact.js
//! 
//! define variables and functions for Tech Contact Information
//!
//! author: Fwu
//!
//! created: 8/23/2012
//! last updated: 8/23/2012
//! 
//! Copyright Notice
//! All Rights Reserved. The information contained in this document is proprietary to
//! Sea Tel, Inc. This document may not be reproduced or distributed in any form
//! without prior consent of Sea Tel, Inc.  
//! Copyright � 2011 Sea Tel, Inc is doing business as Cobham SATCOM.  
***************************************************************************/
 
  function populateParams(){
  
     var url='cgi-bin/getTechContact';
     var contactInfo; 
     var xmlhttp = parent.parent.getAjaxReqObj();
  
     xmlhttp.open('GET',url,false);
     xmlhttp.send(null);
      
     if (xmlhttp.readyState == 4) {  
         if (xmlhttp.status==200){    	      
              try{
            	  contactInfo = parent.parent.trimLeadingBlankElements(xmlhttp.responseText); 
              }catch(e){
              	   //
              }   	      
     	}else{ 
     		  xmlhttp.abort();
     		  contactInfo=null;
         } 
      } 
       
       if (contactInfo == null || contactInfo.length == 0){
    	   
      	   parent.parent.noRspsCount++;
      	   
       }else{
    	    	     
    	        var spairs = contactInfo.split('<br>');
    	          
    	  	    for (i=0; i<spairs.length; i++){
    	             
    	             var pairStr = spairs[i]; 
    	                 	                 	 
    	             switch (i){
    	             
		  	               case 0:
		  	            	   document.getElementById('company').value = spairs[i];
		  	                   break;
    	             
	    	               case 1:
	    	            	   var address = spairs[i].replace( /\s\s+/g, " " );   // trim the while spaces that follows a space
	    	            	   document.getElementById('address').value = address;
	    	                   break;
	    	                 
		  	               case 2:	  	            	   
								var cityStateZip = spairs[i];      //example: Concord, CA 94520		
								var posCityEnd = cityStateZip.indexOf(',');										
								var city = cityStateZip.substring(0, posCityEnd);
								var stateZip = cityStateZip.substring(posCityEnd + 1, cityStateZip.length);   // posCityEnd + 2: skip the space in front of state
								var stateZipArr = stateZip.split(' ');
								var state = stateZipArr[0];
								var zipcode = stateZipArr[1];					
								
								city = city.replace( /\s\s+/g, " " );
								state = state.replace( /\s\s+/g, " " );
								zipcode = zipcode.replace( /\s\s+/g, " " );
								
								document.getElementById('city').value = city;
								document.getElementById('state').value = state;
								document.getElementById('zipcode').value = zipcode;
															
			  	                break;
	    	             
		    	           case 3:
		    	        	    var country = spairs[i].replace( /\s\s+/g, " " );
		    	        	    document.getElementById('country').value = country;
		    	                break;	
		    	                
		    	           case 4:
	    	                    ;     // skip a blank line
	    	                    break;     
		    	                 		                   
		    	           case 5:
		    	        	    var emailaddr = spairs[i].replace( /\s\s+/g, " " );
		    	        	     document.getElementById('emailaddr').value = emailaddr;
		    	                 break;
		    	                 
		    	           case 6:
		    	        	    var phonenum = spairs[i].replace( /\s\s+/g, " " );
		    	        	     document.getElementById('phonenum').value = phonenum;
		    	                 break;	     
		    	                      
	    	              default:
	    	                    ;
	    	                    break;
    	              }

    	       }   	  	     	   
       }
             
	   if (parent.parent.isSysLocked()){
		   disablePage();
	   }
       
  }
  

  function saveData(){
  
     var url='cgi-bin/setTechContact'; 
     var saveProgLayerObj = document.getElementById('saveprogress');   
     var xmlhttp = parent.parent.getAjaxReqObj();
     
	 if (!parent.parent.serverAlive){	
		   alert(parent.parent.serverDnMsg); 
		   return false;
	 }   
     
	 disablePage();
     goParentShowHideSave(0);
    
     xmlhttp.onreadystatechange=function(){
       if (xmlhttp.readyState==4){
	       if (xmlhttp.status==200){
               var errMsg = parent.parent.trimLeadingBlankElements(xmlhttp.responseText); 
			   if (errMsg != 'OK'){
				    goParentShowHideSave(0);
				    enablePage();				   
				    parent.parent.goLogin(errMsg);
			   }else{	  	
				    setTimeout('goParentShowHideSave(0)',2000);
				    setTimeout('enablePage()',2020);				    		  
			   }
           }else{
    		   xmlhttp.abort();
  	       }
       }
    }
 
    xmlhttp.open('POST',url,true);
	xmlhttp.setRequestHeader("Content-type","application/x-www-form-urlencoded");
    xmlhttp.send(getParams());
  }
  
 
  function validParams(){
    
	  var company = document.getElementById('company').value;
	  var address = document.getElementById('address').value;
	  var city = document.getElementById('city').value;
	  var state = document.getElementById('state').value;
	  var zipcode = document.getElementById('zipcode').value;
	  var country = document.getElementById('country').value;
	  var phonenum = document.getElementById('phonenum').value;
	  var emailaddr = document.getElementById('emailaddr').value;
	  
	  if (company==null || company.length < 2){
		  alert('Company  can not be empty');
		  document.getElementById('company').focus();  
		  return false;
	  }
	  if (address==null || address.length < 2){
		  alert('Company address can not be empty');
		  document.getElementById('address').focus();
		  return false;
	  }
	  if (city==null || city.length < 2){
		  alert('City  can not be empty');
		  document.getElementById('city').focus();
		  return false;
	  }
	  if (state==null || state.length < 2){
		  alert('State or Province can not be empty');
		  document.getElementById('state').focus();
		  return false;
	  }
	  if (zipcode==null || zipcode.length < 2){
		  alert('Zip code  can not be empty');
		  document.getElementById('zipcode').focus();
		  return false;
	  }
	  if (country==null || country.length < 2){
		  alert('Country can not be empty');
		  document.getElementById('country').focus();
		  return false;
	  }
	  if (phonenum==null || phonenum.length < 2){
		  alert('Phone number is misssing');
		  document.getElementById('phonenum').focus();
		  return false;
	  }
	  if (emailaddr!=null){
		  var pos1 = emailaddr.indexOf('@');
		  var pos2 = emailaddr.indexOf('.');
		  
		  if (pos1 == -1 || pos2 == -1){
			  alert('Emaill addres is incorrect');  
			  document.getElementById('emailaddr').focus();
			  return false;
		  } 
	  }
	    	  
      return true;
  }
  
  function getParams(){
    
	  var company = document.getElementById('company').value;
	  var address = document.getElementById('address').value;
	  var city = document.getElementById('city').value;
	  var state = document.getElementById('state').value;
	  var zipcode = document.getElementById('zipcode').value;
	  var country = document.getElementById('country').value;
	  var phonenum = document.getElementById('phonenum').value;
	  var emailaddr = document.getElementById('emailaddr').value;
	
	  var urlParams='company='.concat(company).concat('&address=').concat(address).concat('&city=').concat(city).concat('&state=').concat(state)
	  .concat('&zipcode=').concat(zipcode).concat('&country=').concat(country).concat('&phonenum=').concat(phonenum).concat('&emailaddr=').concat(emailaddr)
	  
	  return urlParams;
  }
  
  function goParentShowHideSave(id){
	  parent.parent.showHideSave(id, getSaveProgLayerObj());
  }
  
  function getSaveProgLayerObj(){
	  return document.getElementById('saveprogress');
  }
 

  