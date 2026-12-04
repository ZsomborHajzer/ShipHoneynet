/***************************************************************************
//!
//! wizardHtml.js
//!
//! define variables and functions for configuration and commisioning wizard
//!
//! author: Fwu
//!
//! created: 2/13/2013
//! last updated: 4/18/2013
//!
//! Copyright Notice
//! All Rights Reserved. The information contained in this document is proprietary to
//! Sea Tel, Inc. This document may not be reproduced or distributed in any form
//! without prior consent of Sea Tel, Inc.
//! Copyright � 2013 Sea Tel, Inc is doing business as Cobham SATCOM.
 ***************************************************************************/

function startWizard() {

	setWizardFlag();

	var wizardHtml = "<table cellspacing='0' cellpadding='0'>";
	wizardHtml += "<tr><td>&nbsp;</td></tr>";
	wizardHtml += "<tr><td>&nbsp;</td></tr>";
	wizardHtml += "<tr><td>&nbsp;</td></tr>";
	wizardHtml += "<tr><td colspan='6'><span id='xlgfont'>Welcome to Commissioning Wizard</span></td></tr>";
	wizardHtml += "<tr><td colspan='6'>&nbsp;</td></tr>";
	wizardHtml += "<tr>";
	wizardHtml += "    <td align='right' colspan='6'><button type='button' class='hbtnmd0' onClick='initWeb();'><span id='lgfont'>Start</span></button></td>";
	wizardHtml += "</tr>";
	wizardHtml += "<tr><td colspan='6'>&nbsp;</td></tr>";
	wizardHtml += "</table>";

	var d = document.getElementById('wizarddiv');
	d.innerHTML = wizardHtml;
}

function showErrorWarning() {

	var wizardHtml = "<table cellspacing='0' cellpadding='0'>";

	wizardHtml += "<tr><td>&nbsp;</td></tr>";
	wizardHtml += "<tr><td>&nbsp;</td></tr>";
	wizardHtml += "<tr><td><span id='xlgfont'>There are errors. Try to run wizard at later time</span></td></tr>";
	wizardHtml += "<tr><td>&nbsp;</td></tr>";
	wizardHtml += "</table>";

	var d = document.getElementById('wizarddiv');
	d.innerHTML = wizardHtml;
}

function showIp() {

	setWizardFlag();
	var msg = 'Note: new IP will be in effect only after system reboot';
	var wizardHtml = "<table cellspacing='0' cellpadding='0'>";

	wizardHtml += "<tr><td colspan='2'>&nbsp;</td></tr>";
	wizardHtml += "<tr><td colspan='2'>&nbsp;</td></tr>";
	wizardHtml += "<tr><td colspan='2' align='left'><span id='xlgfont'>Network</span></td></tr>";
	wizardHtml += "<tr><td colspan='2'>&nbsp;</td></tr>";
	wizardHtml += "<tr>";
	wizardHtml += "   <td align='right' id='lgfont'>IP Address&nbsp;</td>";
	wizardHtml += "   <td align='left' id='lgfont'><input id='ip' name='ip' value='";
	wizardHtml += ipold;
	wizardHtml += "' size='15' onchange='verifyIpMaskGw();'></td>";
	wizardHtml += "</tr>";
	wizardHtml += "<tr>";
	wizardHtml += "    <td align='right' id='lgfont'>Subnet Mask&nbsp;</td>";
	wizardHtml += "    <td align='left' id='lgfont'><input id='netmask' name='netmask' value='";
	wizardHtml += netmaskold;
	wizardHtml += "' size='15' onchange='verifyIpMaskGw();'></td>";
	wizardHtml += "</tr>";
	wizardHtml += "<tr>";
	wizardHtml += "    <td align='right' id='lgfont'>Gateway&nbsp;</td>";
	wizardHtml += "    <td align='left' id='lgfont'><input id='gateway' name='gateway' value='";
	wizardHtml += gatewayold;
	wizardHtml += "' size='15' onchange='verifyIpMaskGw();'></td>";
	wizardHtml += "</tr>";
	wizardHtml += "<tr><td colspan='2' align='left' id='lgfont'>";
	wizardHtml += msg.fontcolor('red');
	wizardHtml += "</td></tr>";
	wizardHtml += "<tr><td colspan='2'>&nbsp;</td></tr>";
	wizardHtml += "<tr><td colspan='2'>&nbsp;</td></tr>";
	wizardHtml += "<tr><td colspan='2' align='right'><div id='btndiv' name='btndiv'></div></td></tr>";
	wizardHtml += "</table>";

	var d = document.getElementById('wizarddiv');
	d.innerHTML = wizardHtml;

	showNextRebootBtn(0);

}

function showNextRebootBtn(btn) {

	var btnLabel = 'Next';

	if (btn == 1) {
		btnLabel = 'Reboot';
	}

	var wizardHtml = "<table cellspacing='0' cellpadding='0'>";
	wizardHtml += "<tr><td>&nbsp;</td><td align='right'><button type='button' class='hbtnmd0' onClick='isIPchange();'><span id='lgfont'>";
	wizardHtml += btnLabel;
	wizardHtml += "</span></td></tr>";
	wizardHtml += "</table>";

	var d = document.getElementById('btndiv');
	d.innerHTML = wizardHtml;
}

function showBaudRate() {

	var wizardHtml = "<table cellspacing='0' cellpadding='0'>";

	wizardHtml += "<tr><td colspan='2'>&nbsp;</td></tr>";
	wizardHtml += "<tr><td colspan='2'>&nbsp;</td></tr>";
	wizardHtml += "<tr><td align='left' colspan='2'>&nbsp;</td></tr>";
	wizardHtml += "<tr><td colspan='2' align='left'><span id='xlgfont'>MXP Serial Port</span></td></tr>";
	wizardHtml += "<tr><td colspan='2'>&nbsp;</td></tr>";

	if (isgx != 'true') {

		wizardHtml += "<tr>";
		wizardHtml += "     <td align='right' id='lgfont'>Aux 232&nbsp;</td>";
		wizardHtml += " 	  <td align='left' id='lgfont'>";
		wizardHtml += "	      <select id='portc' name='aux232'>";
		wizardHtml += "			<option value='4800'>4800</option>";
		wizardHtml += "			<option value='9600'>9600</option>";
		wizardHtml += "			<option value='19200'>19200</option>";
		wizardHtml += "			<option value='38400'>38400</option>";
		wizardHtml += "		    <option value='57600'>57600</option>";
		wizardHtml += "		    <option value='115200'>115200</option>";
		wizardHtml += "	     </select>&nbsp;bps&nbsp;(on J14)";
		wizardHtml += "     </td>";
		wizardHtml += "</tr>";
		wizardHtml += "<tr>";
		wizardHtml += "    <td align='right' id='lgfont'>&nbsp;&nbsp;&nbsp;Console&nbsp;</td>";
		wizardHtml += "	 <td align='left' id='lgfont'>";
		wizardHtml += "	     <select id='mxpconsole' name='mxpconsole'>";
		wizardHtml += "			<option value='4800'>4800</option>";
		wizardHtml += "			<option value='9600'>9600</option>";
		wizardHtml += "			<option value='19200'>19200</option>";
		wizardHtml += "			<option value='38400'>38400</option>";
		wizardHtml += "			<option value='57600'>57600</option>";
		wizardHtml += "			<option value='115200'>115200</option>";
		wizardHtml += "		</select>&nbsp;bps&nbsp;(RS232 on J8 for CLI commands)";
		wizardHtml += "	 </td>";
		wizardHtml += "</tr>";
	}

	wizardHtml += "<tr>";
	wizardHtml += "   <td align='right' id='lgfont'>&nbsp;&nbsp;&nbsp;NMEA 0183&nbsp;</td>";
	wizardHtml += "   <td align='left' id='lgfont'>";
	wizardHtml += "      <select id='nmea' name='nmea'>";
	wizardHtml += "			<option value='4800'>4800</option>";
	wizardHtml += "			<option value='9600'>9600</option>";
	wizardHtml += "			<option value='19200'>19200</option>";
	wizardHtml += "			<option value='38400'>38400</option>";
	wizardHtml += "			<option value='57600'>57600</option>";
	wizardHtml += "			<option value='115200'>115200</option>";
	if (isgx != 'true') {
		wizardHtml += "	   	</select>&nbsp;bps&nbsp;(on J13 for NMEA 0183 sentences)";
	} else {
		wizardHtml += "	   	</select>&nbsp;bps&nbsp;(on J11 for NMEA 0183 sentences)";
	}
	wizardHtml += "	 </td>";
	wizardHtml += "</tr>";

	if (isgx != 'true') {

		wizardHtml += "<tr>";
		wizardHtml += "    <td align='right' id='lgfont'>&nbsp;&nbsp;&nbsp;OBM/Modem&nbsp;</td>";
		wizardHtml += "	 <td align='left' id='lgfont'>";
		wizardHtml += "	      <select id='obm' name='obm'>";
		wizardHtml += " 			<option value='4800'>4800</option>";
		wizardHtml += " 			<option value='9600'>9600</option>";
		wizardHtml += "			<option value='19200'>19200</option>";
		wizardHtml += "			<option value='38400'>38400</option>";
		wizardHtml += "			<option value='57600'>57600</option>";
		wizardHtml += "			<option value='115200'>115200</option>";
		wizardHtml += "		</select>&nbsp;bps&nbsp;(on J10 for NMEA to Modem and OBM connections)";
		wizardHtml += "	 </td>";
		wizardHtml += " </tr>";
	}

	wizardHtml += "<tr><td colspan='2'>&nbsp;</td></tr>";

	if (isgx != 'true') {
		wizardHtml += "<tr><td colspan='2'><img src='";
		wizardHtml += getRearPortImg();
		wizardHtml += "'></td></tr>";
	} else {
		wizardHtml += "<tr><td colspan='2'><img src='";
		wizardHtml += getGxRearPortImg();
		wizardHtml += "'></td></tr>";
	}
	wizardHtml += "<tr><td colspan='2'>&nbsp;</td></tr>";
	wizardHtml += "<tr><td colspan='2'>&nbsp;</td></tr>";

	wizardHtml += "<tr>";
	if (isgx != 'true') {
		wizardHtml += "  <td align='left'><button type='button' class='hbtnmd1' onClick='showIp();'><span id='lgfont'>Previous</span></td>";
		wizardHtml += "  <td align='right'><button type='button' class='hbtnmd0' onClick='showGyroSel();'><span id='lgfont'>Next</span></td>";
	} else {
		wizardHtml += "  <td>&nbsp;</td><td align='right'><button type='button' class='hbtnmd0' onClick='showGyroSel();'><span id='lgfont'>Next</span></td>";
	}
	wizardHtml += "</tr>";

	wizardHtml += "</table>";

	var d = document.getElementById('wizarddiv');
	d.innerHTML = wizardHtml;

	performBaudRateSel();
}

/*
function showRefl(){

setWizardFlag();

var wizardHtml="<table cellspacing='0' cellpadding='0'>";

wizardHtml+="<tr><td>&nbsp;</td></tr>";
wizardHtml+="<tr><td>&nbsp;</td></tr>";
wizardHtml+="<tr><td><span id='xlgfont'>Which reflector to use?</span></td></tr>";
wizardHtml+="<tr>";
wizardHtml+="   <td align='left'><input type='radio' id='selant' name='selant' value='PRIMARY_REFLECTOR' checked><span id='lgfont'>Primay</span> &nbsp; <input type='radio' id='selant' name='selant' value='SECONDARY_REFLECTOR'><span id='lgfont'>Secondary</span></td>";
wizardHtml+="</tr>";
wizardHtml+="<tr><td>&nbsp;</td></tr>";
wizardHtml+="<tr><td align='right'><button type='button' class='hbtnmd0' onClick='if (setReflector()){showGyroQA();}'><span id='lgfont'>Next</span></td></tr>";
wizardHtml+="<tr><td>&nbsp;</td></tr>";
wizardHtml+="</table>";

var d = document.getElementById('wizarddiv');
d.innerHTML = wizardHtml;

performReflClk();
}
 */
 
var searchpatternID = 'searchpattern';

function showGyroSel() {

    getSearchPattern();

	setBaudRate();

	var wizardHtml = "<table cellspacing='0' cellpadding='0' style='width: 100%;'>";
	wizardHtml += "<tr>";
	wizardHtml += "<td style='text-align: left;'>";
	wizardHtml += "<p style='font-family: Tahoma; font-size: 22px; font-weight: bold;'>Search Pattern:</p>";
	wizardHtml += "<select id='" + searchpatternID + "' onchange='changeSearchPattern();' disabled='disabled'>";
	wizardHtml += " <option value='INCLINED'>Inclined</option>";
	wizardHtml += " <option value='SKY_SEARCH'>Sky Search</option>";
	wizardHtml += " <option value='SPIRAL'>Spiral</option>";
	wizardHtml += "</select>";
	wizardHtml += "<div style='text-align: left; margin-top: 23px;'>"
	wizardHtml += "	<button type='button' class='hbtnmd1' onClick='showBaudRate();'><span id='lgfont'>Previous</span>";
	wizardHtml += "</div>"
	wizardHtml += "</td>";
	wizardHtml += "<td>";
	wizardHtml += "<table cellspacing='0' cellpadding='0'>";

	wizardHtml += "<tr><td colspan='2' align='left' id='xlgfont'>Gyro</td></tr>";
	wizardHtml += "<tr>";
	wizardHtml += "  <td colspan='2'>";
	wizardHtml += "  <table>";
	wizardHtml += "   <tr>";
	wizardHtml += "     <td>&nbsp;</td>";
	wizardHtml += " 	   <td align='right' id='lgfont'>Type&nbsp;</td>";
	wizardHtml += "     <td align='left' id='lgfont'>";
	wizardHtml += "	 	  <select id='gyro' name='gyro' size='1' onchange='showManulGyroNmea();'>";
	if (isgx != 'true' && islite != 'true') {
		wizardHtml += "			<option value='360:1'>360:1 Synchro</option>";
		wizardHtml += "			<option value='90:1'>90:1 Synchro</option>";
		wizardHtml += "			<option value='36:1'>36:1 Synchro</option>";
		wizardHtml += "			<option value='1:1'>1:1 Synchro</option>";
		wizardHtml += "	    	<option value='SBS'>Step by Step</option>";
	}
	wizardHtml += "			<option value='FIXED' selected>Fixed</option>";
	wizardHtml += "          <option value='NO_GYRO'>No gyro</option>";
	wizardHtml += "			<option value='NMEA'>NMEA</option>";
	wizardHtml += "		  </select>";
	wizardHtml += " 	   </td>";
	wizardHtml += "	</tr>";
	wizardHtml += "	<tr><td>&nbsp;</td><td colspan='3'><div id='gyroNmea' name='gyroNmea'></div></td></tr>";
	wizardHtml += "	<tr><td>&nbsp;</td><td colspan='3'><div id='gyropic' name='gyropic'></div></td></tr>";
	wizardHtml += "  </table>";
	wizardHtml += "  </td>";
	wizardHtml += "</tr>";
	wizardHtml += "<tr>";
	wizardHtml += "    <td align='left'></td>";
	if (isgx == 'true') {
		wizardHtml += "<td align='right'><button type='button' class='hbtnmd0' onClick='if(setGyroParams()){showBlockZone();}'><span id='lgfont'>Next</span></td>";
	} else {
		wizardHtml += "<td align='right'></td>";
	}
	wizardHtml += "</tr>";
	wizardHtml += "</table>";
	wizardHtml += "<div>";
	wizardHtml += "<button type='button' class='hbtnmd0' onClick='if(setGyroParams()){showModemType();}'><span id='lgfont'>Next</span>";
	wizardHtml += "</div>";
	wizardHtml += "</td>";
	wizardHtml += "</tr>";
	wizardHtml += "</table>";

	var d = document.getElementById('wizarddiv');
	d.innerHTML = wizardHtml;

	performGyroTypeSel();
	showManulGyroNmea();
}

function getSearchPattern() {
    var url = "cgi-bin/getSysStatus";
    
    var xmlhttp;
    
    if ( window.XMLHttpRequest ) {
        xmlhttp = new XMLHttpRequest();
    }
    else if ( window.ActiveXObject ) {
        xmlhttp = new ActiveXObject("Microsoft.XMLHTTP");
    }
    
    xmlhttp.onreadystatechange = function() {
        if ( xmlhttp.readyState == 4 && xmlhttp.status == 200 ) {
            if ( xmlhttp.responseText ) {
                var response = xmlhttp.responseText;
                var select = document.getElementById(searchpatternID);
                var options = select.options;
                var searchPatternStart = response.indexOf('sptn=');
                
                var i = searchPatternStart + 4;
                for(; i < response.length && response[i] != ';'; i++) {}
                
                var srchPat = response.substring(searchPatternStart + 5, i).trim();
                
                for(var j =0; j < options.length; j++) {
                    if ( options[j].value == srchPat ) {
                        if ( options[j].selected !== undefined ) {
                            options[j].selected = true;
                        }
                        else {
                            select.selectedIndex = j;
                        }
                        select.disabled = false;
                        break;
                    }
                }
            }  
        }
    };
    
    xmlhttp.open('GET', url, true);
    xmlhttp.send();
}

function changeSearchPattern() {
    var url = 'cgi-bin/setSatSearch?SEARCH_PATTERN=';
    var selectedIndex = document.getElementById(searchpatternID).selectedIndex;
    var options = document.getElementById(searchpatternID).options;
    
    if ( options && options.length ) {
        url += options[selectedIndex].value ;
        spattern = options[selectedIndex].value ;
        
        var xmlhttp;
        
        if ( window.XMLHttpRequest ) {
            xmlhttp = new XMLHttpRequest();
        }
        else if ( window.ActiveXObject ) {
            xmlhttp = new ActiveXObject("Microsoft.XMLHTTP");
        }
        
        xmlhttp.open('GET', url, true);
        xmlhttp.send();
    }
}

function showManulGyroNmea() {

	var selObj = document.wizardform.elements["gyro"];
	var selVal = selObj.options[selObj.selectedIndex].value;
	var nmeaHtml = "<table cellspacing='0' cellpadding='0'>";

	if (selVal == '1:1') {

		document.getElementById('gyroNmea').style.visibility = 'hidden';

		var d = document.getElementById('gyroNmea');
		d.innerHTML = "";

		nmeaHtml += "<tr><td colspan='2'><img src='";
		nmeaHtml += getGyroSyncImg();
		nmeaHtml += "'></td></tr>";
		nmeaHtml += "<tr><td>&nbsp;</td></tr>";
		nmeaHtml += "</table>";

		var d = document.getElementById('gyropic');
		d.innerHTML = nmeaHtml;

	} else {

		var d = document.getElementById('gyropic');
		d.innerHTML = "";

		document.getElementById('gyroNmea').style.visibility = 'visible';

		if (selVal == 'NMEA') {

			nmeaHtml += "<tr>";
			nmeaHtml += "  <td align='right' id='lgfont'>&nbsp;Heading ID&nbsp;</td>";
			nmeaHtml += "  <td align='left' id='lgfont'>";
			nmeaHtml += "    <select id='hdgid' name='hdgid'>";
			nmeaHtml += "  	 <option value='HDD'>HDD</option>";
			nmeaHtml += "	 <option value='HDG'>HDG</option>";
			nmeaHtml += "  	 <option value='HDM'>HDM</option>";
			nmeaHtml += "  	 <option value='HDT'>HDT</option>";
			nmeaHtml += "  	 <option value='THS'>THS</option>";
			nmeaHtml += "    </select>";
			nmeaHtml += "  </td>";
			nmeaHtml += "</tr>";
			nmeaHtml += "<tr>";
			nmeaHtml += "  <td align='right' id='lgfont'>&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;Port&nbsp;&nbsp;</td>";
			nmeaHtml += "  <td align='left'>";
			nmeaHtml += "    <select id='gyroport' name='gyroport'>";
			if (isgx != 'true') {
				nmeaHtml += "  	 <option value='AUX232'>Aux 232</option>";
			}
			nmeaHtml += "	  	 <option value='NMEA_0183'>NMEA_0183</option>";
			nmeaHtml += "    </select>";
			nmeaHtml += "  </td>";
			nmeaHtml += "</tr>";

		} else {

			nmeaHtml += "<tr>";
			if (selVal == 'FIXED' || selVal == 'NO_GYRO') {
				nmeaHtml += "      <td align='right' id='lgfont'>Heading&nbsp;</td>";
			} else {
				nmeaHtml += "      <td align='right' id='lgfont'>Initial&nbsp;</td>";
			}
			nmeaHtml += "        <td align='left' id='lgfont'><input id='manualgyro' name='manualgyro' value='";
			nmeaHtml += manualgyro;
			nmeaHtml += "' size='5' maxlength='6'>&nbsp;deg</td>";
			nmeaHtml += "</tr>";
		}

		if (selVal != 'NO_GYRO' && selVal != 'FIXED') {

			nmeaHtml += "<tr><td colspan='2'>&nbsp;</td></tr>";

			if (selVal == 'NMEA') {
				if (isgx != 'true') {
					nmeaHtml += "<tr><td colspan='2'><img src='";
					nmeaHtml += getGyroNmeaImg();
					nmeaHtml += "'></td></tr>";
				} else {
					nmeaHtml += "<tr><td colspan='2'><img src='";
					nmeaHtml += getGxNmeaPortImg();
					nmeaHtml += "'></td></tr>";
				}
			} else if (selVal == 'SBS') { //nmeaHtml+="<tr><td colspan='2'><img src='image/mxpGyroSbsPort.jpg'></td></tr>";
				nmeaHtml += "<tr><td colspan='2'><img src='";
				nmeaHtml += getGyroSbsImg();
				nmeaHtml += "'></td></tr>";
			} else {
				nmeaHtml += "<tr><td colspan='2'><img src='";
				nmeaHtml += getGyroSyncImg();
				nmeaHtml += "'></td></tr>";
			}
		}

		nmeaHtml += "</table>";

		var d = document.getElementById('gyroNmea');
		d.innerHTML = nmeaHtml;

		performGyroPortHdgIdSel();
	}
}

function showModemType() {

	var wizardHtml = "<table cellspacing='0' cellpadding='0'>";

	wizardHtml += "<tr><td colspan='3' align='left' id='xlgfont'>Modem</td></tr>";
	wizardHtml += "<tr>";
	wizardHtml += "    <td align='right' id='lgfont'>Type&nbsp;</td>";
	wizardHtml += "    <td align='left'>";
	wizardHtml += "	      <select id='xmodemtype' name='xmodemtype' onchange='showModemIo();'>";
	wizardHtml += "		    <option value='IDIRECT'>iDirect</option>";
	wizardHtml += "		    <option value='COMTECH'>ComTech</option>";
	wizardHtml += "			<option value='GILAT'>Gilat</option>";
	wizardHtml += "			<option value='HUGHES'>Hughes</option>";
	wizardHtml += "			<option value='STM'>STM</option>";
	wizardHtml += "			<option value='VIASAT'>Viasat</option>";
	wizardHtml += "			<option value='CUSTOM'>Custom</option>";
	wizardHtml += "		  </select>";
	wizardHtml += "     </td>";
	wizardHtml += "     <td style='width: 250px'>&nbsp;</td>";
	wizardHtml += "</tr>";
	wizardHtml += "<tr><td colspan='3'><div id='miodiv' name='miodiv'></div></td></tr>";
	wizardHtml += "</table>";

	var d = document.getElementById('wizarddiv');
	d.innerHTML = wizardHtml;

	performTypeSel();
	showModemIo();

	return true;
}

function showModemIo() {

	var selObj = document.wizardform.elements['xmodemtype'];
	var selVal = getSelValue(selObj);
	var mioHtml = "<table cellspacing='0' cellpadding='0'>";

	mioHtml += "<tr>";
	mioHtml += "    <td id='lgfont' align='right'>&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;I/O&nbsp;</td>";
	mioHtml += "    <td align='left'>";
	mioHtml += "       <select id='xmodemio' name='xmodemio' onchange='showModemPgBtn();disableWizRadioBtns2();'>";

	if (selVal == 'CUSTOM') {
		if (islite != 'true') {
			mioHtml += "	  	 <option value='MODEM_RJ45'>Modem RJ45</option>";
		}
		mioHtml += "  	 <option value='OPENAMIP'>Open AMIP</option>";
		mioHtml += "  	 <option value='ROAM'>ROAM</option>";
		mioHtml += "  	 <option value='TMS_1'>TS 1</option>";
		mioHtml += "	  	 <option value='TMS_2'>TS 2</option>";
		mioHtml += "	  	 <option value='CLI'>CLI</option>";
		mioHtml += "	  	 <option value='VACP'>VACP</option>";
	} else if (selVal == 'IDIRECT') {
		if (islite != 'true') {
			mioHtml += "	  	 <option value='MODEM_RJ45'>Modem RJ45</option>";
		}
		mioHtml += "  	 <option value='TMS_1'>TS 1</option>";
		mioHtml += "	  	 <option value='TMS_2'>TS 2</option>";
		mioHtml += "  	 <option value='OPENAMIP'>Open AMIP</option>";
		mioHtml += "	  	 <option value='CLI'>CLI</option>";
	} else if (selVal == 'COMTECH') {
		if (islite != 'true') {
			mioHtml += "	  	 <option value='MODEM_RJ45'>Modem RJ45</option>";
		}
		mioHtml += "  	 <option value='ROAM'>ROAM</option>";
		mioHtml += "  	 <option value='TMS_1'>TS 1</option>";
		mioHtml += "	  	 <option value='TMS_2'>TS 2</option>";
		mioHtml += "	  	 <option value='CLI'>CLI</option>";
	} else {
		if (islite != 'true') {
			mioHtml += "	  	 <option value='MODEM_RJ45'>Modem RJ45</option>";
		}
		mioHtml += "  	 <option value='TMS_1'>TS 1</option>";
		mioHtml += "	  	 <option value='TMS_2'>TS 2</option>";
		mioHtml += "	  	 <option value='CLI'>CLI</option>";
		mioHtml += "	  	 <option value='VACP'>VACP</option>";
		mioHtml += "       </select></td>";
		mioHtml += "  </tr>";
	}

	mioHtml += "       </select></td>";
	mioHtml += "  </tr>";
	mioHtml += "</table>";
	mioHtml += "<table cellspacing='0' cellpadding='0'>";
	mioHtml += "  <tr><td><div id='paramdiv' name='paramdiv'></div></td></tr>";
	mioHtml += "</table>";
	mioHtml += "<table cellspacing='0' cellpadding='0'>";
	mioHtml += "  <tr><td><div id='picbtndiv' name='picbtndiv'></div></td></tr>";
	mioHtml += "</table>";

	var d = document.getElementById('miodiv');
	d.innerHTML = mioHtml;

	performIOSel();

	if (selVal != 'CUSTOM') {
		resetModemIoParams(selVal);
		setTimeout('showModemParams(1)', 1000);
	} else {
		showModemParams(0);
	}

	showModemPgBtn();
}

function showModemPgBtn() {

	var dropLstObj = document.wizardform.elements["xmodemio"];
	var xmodemio = getSelValue(dropLstObj);
	var mioHtml = "<table cellspacing='0' cellpadding='0'>";

	mioHtml += "<tr><td colspan='3'>&nbsp;</td></tr>";
	if (xmodemio == 'MODEM_RJ45') {
		mioHtml += "<tr><td colspan='2'><img src='";
		mioHtml += getModRJ45Img();
		mioHtml += "'></td></tr>";
	} else if (xmodemio == 'TMS_1') {
		mioHtml += "<tr><td colspan='2'><img src='";
		mioHtml += getModTs1Img();
		mioHtml += "'></td></tr>";
	} else if (xmodemio == 'TMS_2') {
		mioHtml += "<tr><td colspan='2'><img src='";
		mioHtml += getModTs2Img();
		mioHtml += "'></td></tr>";
	}

	mioHtml += "<tr><td colspan='3'>&nbsp;</td></tr>";
	mioHtml += "<tr>";
	mioHtml += "<td align='left' colspan='1'><button type='button' class='hbtnmd1' onClick='showGyroSel();'><span id='lgfont'>Previous</span></button></td>";
	mioHtml += "<td style='width: 250px' colspan='1'>&nbsp;</td>";
	mioHtml += "<td align='right' colspan='1'><button type='button' class='hbtnmd0' onClick='if(setModemParams()){showBlockZone();}'><span id='lgfont'>Next</span></button></td>";
	mioHtml += "</tr>";

	mioHtml += "</table>";

	var d = document.getElementById('picbtndiv');
	d.innerHTML = mioHtml;

}

function disableWizRadioBtns2() {
	var temp = document.wizardform.elements["xmodemtype"].selectedIndex;
	var mdmType = document.wizardform.elements["xmodemtype"].options[temp].value;
	temp = document.wizardform.elements["xmodemio"].selectedIndex;
	var mdmIO = document.wizardform.elements["xmodemio"].options[temp].value;

	var radioButtons = new Array("lockinpol", "lockinvolt", "lockinpull", "blkoutpol", "blkoutpull");
	var i = 0, j = 0;

	if(!Array.prototype.indexOf) {
		Array.prototype.indexOf = function(obj, start) {
		for (var i = (start || 0), j = this.length; i < j; i++) {
			if (this[i] === obj) { return i; }
		}
		return -1;
		}
	}
	
	for (i = 0; i < document.wizardform.elements.length; i++) {
		if (document.wizardform.elements[i].id == "xmodemlock") {
			document.wizardform.elements[i].disabled = false;
		}
		else if (radioButtons.indexOf(document.wizardform.elements[i].id) >= 0) {
			document.wizardform.elements[i].disabled = true;
		}
	}

	if (mdmType == "CUSTOM") {
		if (mdmIO == "MODEM_RJ45") {
			for (i = 0; i < document.wizardform.elements.length; i++) {
				if (document.wizardform.elements[i].id == "lockinpol" || document.wizardform.elements[i].id == "blkoutpol") {
					document.wizardform.elements[i].disabled = false;
				}
			}
		} else if (mdmIO == "TMS_2" || mdmIO == "TMS_1") {
			for (i = 0; i < document.wizardform.elements.length; i++) {
				if (radioButtons.indexOf(document.wizardform.elements[i].id) >= 0) {
					document.wizardform.elements[i].disabled = false;
				}
			}
		}
	} 
}

function showModemParams(isDisable) {

	var wizardHtml = "<table cellspacing='0' cellpadding='0'>";

	wizardHtml += "<tr>";
	wizardHtml += "	    <td align='right'>&nbsp;</td>";
	wizardHtml += "	    <td align='right' id='lgfont'>Lock</td>";
	wizardHtml += "		<td align='left'><input type='radio' id='xmodemlock' name='xmodemlock' value='OFF'><span id='lgfont'>Off</span></td>";
	wizardHtml += "		<td align='left'>&nbsp;<input type='radio' id='xmodemlock' name='xmodemlock' value='ON'><span id='lgfont'>On</span></span></td>";
	wizardHtml += "		<td align='left'>&nbsp;</td>";
	wizardHtml += "</tr>";
	wizardHtml += "<tr>";
	wizardHtml += "	    <td align='left'><span class='sublgtitleRt'>Lock input&nbsp;</span></td>";
	wizardHtml += "	    <td align='right' id='lgfont'>Polarity</td>";
	wizardHtml += "		<td align='left'><input type='radio' id='lockinpol' name='lockinpol' value='LOW_LOCK'><span id='lgfont'>Low</span></td>";
	wizardHtml += "		<td align='left'>&nbsp;<input type='radio' id='lockinpol' name='lockinpol' value='HI_LOCK'><span id='lgfont'>Hi</span></td>";
	wizardHtml += "		<td align='left'>&nbsp;</td>";
	wizardHtml += "</tr>";
	wizardHtml += "<tr>";
	wizardHtml += "	    <td align='right'>&nbsp;</td>";
	wizardHtml += "	    <td align='right' id='lgfont'>Voltage</td>";
	wizardHtml += "		<td align='left'><input type='radio' id='lockinvolt' name='lockinvolt' value='3V'><span id='lgfont'>3</span></td>";
	wizardHtml += "		<td align='left'>&nbsp;<input type='radio' id='lockinvolt' name='lockinvolt' value='5V'><span id='lgfont'>5</span></td>";
	wizardHtml += "		<td align='left'>&nbsp;<input type='radio' id='lockinvolt' name='lockinvolt' value='12V'><span id='lgfont'>12</span></td>";
	wizardHtml += "</tr>";
	wizardHtml += "<tr>";
	wizardHtml += "	    <td align='right'>&nbsp;</td>";
	wizardHtml += "	    <td align='right' id='lgfont'>12V pull up</td>";
	wizardHtml += "		<td align='left'><input type='radio' id='lockinpull' name='lockinpull' value='OFF'><span id='lgfont'>Off</span></td>";
	wizardHtml += "		<td align='left'>&nbsp;<input type='radio' id='lockinpull' name='lockinpull' value='ON'><span id='lgfont'>On</span></td>";
	wizardHtml += "		<td align='left'>&nbsp;</td>";
	wizardHtml += "</tr>";
	wizardHtml += "<tr>";
	wizardHtml += "    	<td align='left'><span class='sublgtitleRt'>Block output&nbsp;</span></td>	";
	wizardHtml += "    	<td align='right' id='lgfont'>Polarity</td>";
	wizardHtml += "		<td align='left'><input type='radio' id='blkoutpol' name='blkoutpol' value='LOW_BLOCK'><span id='lgfont'>Low</span></td>";
	wizardHtml += "		<td align='left'>&nbsp;<input type='radio' id='blkoutpol' name='blkoutpol' value='HI_BLOCK'><span id='lgfont'>Hi</span></td>";
	wizardHtml += "		<td align='left'>&nbsp;</td>";
	wizardHtml += "</tr>";
	wizardHtml += "<tr>";
	wizardHtml += "    	<td align='right'>&nbsp;</td>";
	wizardHtml += "    	<td align='right' id='lgfont'>12V pull up</td>";
	wizardHtml += "	  	<td align='left'><input type='radio' id='blkoutpull' name='blkoutpull' value='OFF'><span id='lgfont'>Off</span></td>";
	wizardHtml += "		<td align='left'>&nbsp;<input type='radio' id='blkoutpull' name='blkoutpull' value='ON'><span id='lgfont'>On</span></td>";
	wizardHtml += "		<td align='left'>&nbsp;</td>";
	wizardHtml += "</tr>";
	wizardHtml += "<tr><td colspan='5'>&nbsp;</td></tr>";
	wizardHtml += "</table>";

	var d = document.getElementById('paramdiv');
	d.innerHTML = wizardHtml;

	performClk(isDisable);
	disableWizRadioBtns2();
}

function showBlockZone() {

	var wizardHtml = "<table cellspacing='0' cellpadding='0'>";

	wizardHtml += "<tr><td align='left' colspan='8'><span id='xlgfont'>Blockage Zones</span></td></tr>";
	wizardHtml += "<tr>";
	wizardHtml += "      <td align='right' id='lgfont'>Zone1&nbsp;</td>";
	wizardHtml += "      <td align='left' id='lgfont'><input id='bz1desc' name='bz1desc' value='";
	wizardHtml += bz1desc;
	wizardHtml += "' size='26' maxlength='30'></td>";
	wizardHtml += "      <td align='right' id='lgfont'>&nbsp;REL start&nbsp;</td>";
	wizardHtml += "      <td align='left' id='lgfont'><input id='bz1rels' name='bz1rels' value='";
	wizardHtml += bz1rels;
	wizardHtml += "' size='5' maxlength='5'>&nbsp;deg&nbsp;</td>";
	wizardHtml += "      <td align='right' id='lgfont'>&nbsp;REL end&nbsp;</td>";
	wizardHtml += "      <td align='left' id='lgfont'><input id='bz1rele' name='bz1rele' value='";
	wizardHtml += bz1rele;
	wizardHtml += "' size='5' maxlength='5'>&nbsp;deg&nbsp;</td>";
	wizardHtml += "      <td align='right' id='lgfont'>&nbsp;EL&nbsp;</td>";
	wizardHtml += "      <td align='left' id='lgfont'><input id='bz1el' name='bz1el' value='";
	wizardHtml += bz1el;
	wizardHtml += "' size='4' maxlength='4'>&nbsp;deg</td>";
	wizardHtml += "</tr>";
	wizardHtml += "<tr>";
	wizardHtml += "      <td align='right' id='lgfont'>Zone2&nbsp;</td>";
	wizardHtml += "      <td align='left' id='lgfont'><input id='bz2desc' name='bz2desc' value='";
	wizardHtml += bz2desc;
	wizardHtml += "' size='26' maxlength='30'></td>";
	wizardHtml += "      <td align='right' id='lgfont'>REL start&nbsp;</td>";
	wizardHtml += "      <td align='left' id='lgfont'><input id='bz2rels' name='bz2rels' value='";
	wizardHtml += bz2rels;
	wizardHtml += "' size='5' maxlength='5'>&nbsp;deg&nbsp;</td>";
	wizardHtml += "      <td align='right' id='lgfont'>REL end&nbsp;</td>";
	wizardHtml += "      <td align='left' id='lgfont'><input id='bz2rele' name='bz2rele' value='";
	wizardHtml += bz2rele;
	wizardHtml += "' size='5' maxlength='5'>&nbsp;deg&nbsp;</td>";
	wizardHtml += "      <td align='right' id='lgfont'>EL&nbsp;</td>";
	wizardHtml += "      <td align='left' id='lgfont'><input id='bz2el' name='bz2el' value='";
	wizardHtml += bz2el;
	wizardHtml += "' size='4' maxlength='4'>&nbsp;deg</td>";
	wizardHtml += "</tr>";
	wizardHtml += "<tr>";
	wizardHtml += "      <td align='right' id='lgfont'>Zone3&nbsp;</td>";
	wizardHtml += "      <td align='left' id='lgfont'><input id='bz3desc' name='bz3desc' value='";
	wizardHtml += bz3desc;
	wizardHtml += "' size='26' maxlength='30'></td>";
	wizardHtml += "      <td align='right' id='lgfont'>&nbsp;REL start&nbsp;</td>";
	wizardHtml += "      <td align='left' id='lgfont'><input id='bz3rels' name='bz3rels' value='";
	wizardHtml += bz3rels;
	wizardHtml += "' size='5' maxlength='5'>&nbsp;deg</td>";
	wizardHtml += "      <td align='right' id='lgfont'>&nbsp;REL end&nbsp;</td>";
	wizardHtml += "      <td align='left' id='lgfont'><input id='bz3rele' name='bz3rele' value='";
	wizardHtml += bz3rele;
	wizardHtml += "' size='5' maxlength='5'>&nbsp;deg</td>";
	wizardHtml += "      <td align='right' id='lgfont'>&nbsp;EL&nbsp;</td>";
	wizardHtml += "      <td align='left' id='lgfont'><input id='bz3el' name='bz3el' value='";
	wizardHtml += bz3el;
	wizardHtml += "' size='4' maxlength='4'>&nbsp;deg</td>";
	wizardHtml += "</tr>";
	wizardHtml += "<tr>";
	wizardHtml += "      <td align='right' id='lgfont'>Zone4&nbsp;</td>";
	wizardHtml += "      <td align='left' id='lgfont'><input id='bz4desc' name='bz4desc' value='";
	wizardHtml += bz4desc;
	wizardHtml += "' size='26' maxlength='30'></td>";
	wizardHtml += "      <td align='right' id='lgfont'>&nbsp;REL start&nbsp;</td>";
	wizardHtml += "      <td align='left' id='lgfont'><input id='bz4rels' name='bz4rels' value='";
	wizardHtml += bz4rels;
	wizardHtml += "' size='5' maxlength='5'>&nbsp;deg</td>";
	wizardHtml += "      <td align='right' id='lgfont'>&nbsp;REL end&nbsp;</td>";
	wizardHtml += "      <td align='left' id='lgfont'><input id='bz4rele' name='bz4rele' value='";
	wizardHtml += bz4rele;
	wizardHtml += "' size='5' maxlength='5'>&nbsp;deg</td>";
	wizardHtml += "      <td align='right' id='lgfont'>&nbsp;EL&nbsp;</td>";
	wizardHtml += "      <td align='left' id='lgfont'><input id='bz4el' name='bz4el' value='";
	wizardHtml += bz4el;
	wizardHtml += "' size='4' maxlength='4'>&nbsp;deg</td>";
	wizardHtml += "</tr>";
	wizardHtml += "<tr><td colspan='8'>&nbsp;</td></tr>";
	wizardHtml += "<tr><td colspan='8'><img src='";
	wizardHtml += getBlkzoneImg();
	wizardHtml += "'></td></tr>";

	wizardHtml += "<tr><td colspan='8'>&nbsp;</td></tr>";
	wizardHtml += "<tr>";

	if (isgx == 'true') {
		wizardHtml += "<td align='left' colspan='4'><button type='button' class='hbtnmd1' onClick='showGyroSel();'><span id='lgfont'>Previous</span></button></td>";
		wizardHtml += "<td align='right' colspan='4'><button type='button' class='hbtnmd0' onClick='if(setBlkZoneParams()){goABS();}'><span id='lgfont'>Next</span></button></td>";
	} else {
		wizardHtml += "<td align='left' colspan='4'><button type='button' class='hbtnmd1' onClick='showModemType();'><span id='lgfont'>Previous</span></button></td>";
		wizardHtml += "<td align='right' colspan='4'><button type='button' class='hbtnmd0' onClick='if (setBlkZoneParams()){goABS();}'><span id='lgfont'>Next</span></button></td>";
	}

	wizardHtml += "</tr>";
	wizardHtml += "</table>";

	var d = document.getElementById('wizarddiv');
	d.innerHTML = wizardHtml;

	return true;
}

function showOpenAmIpPort() {

	var wizardHtml = "<table cellspacing='0' cellpadding='0'>";
	wizardHtml += "<tr><td>&nbsp;</td></tr>";
	wizardHtml += "<tr><td>&nbsp;</td></tr>";
	if (xmodemio == 'OPENAMIP') {
		wizardHtml += "<tr><td align='right' id='xlgfont'>OpenAMIP:&nbsp;</td><td align='right' id='lgfont'>&nbsp;Port&nbsp;</td><td align='left' id='lgfont'>";
		wizardHtml += port;
	} else if (xmodemio == 'ROAM') {
		wizardHtml += "<tr><td align='right' id='xlgfont'>ROAM:&nbsp;</td><td align='right' id='lgfont'>&nbsp;Port&nbsp;</td><td align='left' id='lgfont'>";
		wizardHtml += udport
	}
	wizardHtml += "</td><td align='right' id='lgfont'>&nbsp;IP&nbsp;</td><td align='left' id='lgfont'>";
	wizardHtml += ip;
	wizardHtml += "</td><td>&nbsp;</td><td>&nbsp;</td></tr>";
	wizardHtml += "<tr><td align='right' id='xlgfont'>Desired satellite: &nbsp;</td><td align='right' id='lgfont'>&nbsp;Lon&nbsp;</td><td align='left' id='lgfont'>";
	wizardHtml += satlongt;
	wizardHtml += satsphere;
	wizardHtml += "</td><td align='right' id='lgfont'>&nbsp;Freq&nbsp;</td><td align='left' id='lgfont'>";
	wizardHtml += freq;
	wizardHtml += "</td><td align='right' id='lgfont'>&nbsp;Skew&nbsp;</td><td align='left' id='lgfont'>";
	wizardHtml += skew;
	wizardHtml += "</td></tr>";
	wizardHtml += "<tr><td align='right' id='xlgfont'>&nbsp;</td><td align='right' id='lgfont'>&nbsp;Rx&nbsp;</td><td align='left' id='lgfont'>";
	wizardHtml += lnb;
	wizardHtml += "</td><td align='right' id='lgfont'>&nbsp;Band&nbsp;</td><td align='left' id='lgfont'>";
	wizardHtml += band;
	wizardHtml += "</td><td align='right' id='lgfont'>&nbsp;Tx Pol&nbsp;</td><td align='left' id='lgfont'>";
	wizardHtml += txpol;
	wizardHtml += "</td><td>&nbsp;</td><td>&nbsp;</td></tr>";
	wizardHtml += "<tr><td>&nbsp;</td></tr>";
	wizardHtml += "<tr>";
	wizardHtml += "    <td align='right'><span id='lgfont'>Correct? &nbsp;</span></td><td colspan='6' align='left'>&nbsp;<button type='button' class='hbtnmd0' onClick='comfirmedOpenAmSat(1);'><span id='lgfont'>Yes</span></button>&nbsp&nbsp;<button type='button' class='hbtnmd0' onClick='comfirmedOpenAmSat(0);'><span id='lgfont'>No</span></button></td>";
	wizardHtml += "</tr>";
	wizardHtml += "<tr><td>&nbsp;</td></tr>";
	wizardHtml += "<tr><td>&nbsp;</td></tr>";
	wizardHtml += "</table>";

	var d = document.getElementById('wizarddiv');
	d.innerHTML = wizardHtml;
}

function showErrorExit(errMsg) {

	var wizardHtml = "<table cellspacing='0' cellpadding='0'>";
	wizardHtml += "<tr><td>&nbsp;</td></tr>";
	wizardHtml += "<tr><td>&nbsp;</td></tr>";
	wizardHtml += "<tr><td><span id='xlgfont'>";
	wizardHtml += errMsg;
	wizardHtml += "</span></td></tr>";
	wizardHtml += "<tr><td>&nbsp;</td></tr>";
	wizardHtml += "<tr><td align='right'><button type='button' class='hbtnmd0' onClick='startWizard();'><span id='lgfont'>Exit</span></button></td></tr>";
	wizardHtml += "<tr><td>&nbsp;</td></tr>";
	wizardHtml += "<tr><td>&nbsp;</td></tr>";
	wizardHtml += "</table>";

	var d = document.getElementById('wizarddiv');
	d.innerHTML = wizardHtml;
}

function showMsgPostSave() {

	var wizardHtml = "<table cellspacing='0' cellpadding='0'>";
	wizardHtml += "<tr><td>&nbsp;</td></tr>";
	wizardHtml += "<tr><td>&nbsp;</td></tr>";
	wizardHtml += "<tr><td><span id='xlgfont'>Your configurations have been saved properly.</span></td></tr>";
	wizardHtml += "<tr><td>&nbsp;</td></tr>";
	wizardHtml += "</table>";

	var d = document.getElementById('wizarddiv');
	d.innerHTML = wizardHtml;
}

function showWaitingMsg(msg) {

	var wizardHtml = "<table cellspacing='0' cellpadding='0'>";
	wizardHtml += "<tr><td>&nbsp;</td></tr>";
	wizardHtml += "<tr><td>&nbsp;</td></tr>";
	wizardHtml += "<tr><td align='center'><span id='xlgfont'>";
	wizardHtml += msg;
	wizardHtml += "</span></td></tr>";
	wizardHtml += "</table>";

	var d = document.getElementById('wizarddiv');
	d.innerHTML = wizardHtml;
}

function showDoSearching() {

	if (spattern == 'SKY_SEARCH') {
		newSearchTime = 300000;
	}

	var numTime = newSearchTime / 1000;

	var wizardHtml = "<table cellspacing='0' cellpadding='0'>";
	wizardHtml += "<tr><td>&nbsp;</td></tr>";
	wizardHtml += "<tr><td>&nbsp;</td></tr>";
	wizardHtml += "<tr><td align='center'><span id='xlgfont'>Acquiring satellite signal may take <br> up to ";
	wizardHtml += numTime;
	wizardHtml += " seconds.........Please wait</span></td></tr>";
	wizardHtml += "</table>";

	var d = document.getElementById('wizarddiv');
	d.innerHTML = wizardHtml;

	startSpin();
}

function showSearchResult(isOpenAm) {

	var isLocked = "Unlocked";
	var isFound = "No Satellite Signal Found."
		var btnName = 'Perform Test';

	if (modemStatus == 'ON') {
		isLocked = "Locked";
		isFound = "Satellite Signal Found."
	}

	wizardHtml = "<table cellspacing='0' cellpadding='0'>";
	wizardHtml += "<tr><td colspan='7'>&nbsp;</td></tr>";
	wizardHtml += "<tr><td colspan='7'>&nbsp;</td></tr>";
	wizardHtml += "<tr><td align='center' id='xlgfont' colspan='7'>";
	wizardHtml += isFound;
	wizardHtml += "</td></tr>";
	wizardHtml += "<tr><td align='center' id='xlgfont' colspan='7'>Modem Rx:&nbsp;";
	wizardHtml += isLocked;
	wizardHtml += "</td></tr>";

	if (isOpenAm == 1 && modemStatus == 'OFF') {

		// show satellite parameters
		wizardHtml += "<tr><td colspan='7'>&nbsp;</td></tr>";
		wizardHtml += "<tr><td colspan='7'>&nbsp;</td></tr>";
		if (xmodemio == 'OPENAMIP') {
			wizardHtml += "<tr><td align='right' id='xlgfont'>OpenAMIP:&nbsp;</td><td align='right' id='lgfont'>&nbsp;Port&nbsp;</td><td align='left' id='lgfont'>";
			wizardHtml += port;
		} else if (xmodemio == 'ROAM') {
			wizardHtml += "<tr><td align='right' id='xlgfont'>ROAM:&nbsp;</td><td align='right' id='lgfont'>&nbsp;Port&nbsp;</td><td align='left' id='lgfont'>";
			wizardHtml += udport
		}
		wizardHtml += "</td><td align='right' id='lgfont'>&nbsp;IP&nbsp;</td><td align='left' id='lgfont'>";
		wizardHtml += ip;
		wizardHtml += "</td><td>&nbsp;</td><td>&nbsp;</td></tr>";
		wizardHtml += "<tr><td align='right' id='xlgfont'>Desired satellite: &nbsp;</td><td align='right' id='lgfont'>&nbsp;Lon&nbsp;</td><td align='left' id='lgfont'>";
		wizardHtml += satlongt;
		wizardHtml += satsphere;
		wizardHtml += "</td><td align='right' id='lgfont'>&nbsp;Freq&nbsp;</td><td align='left' id='lgfont'>";
		wizardHtml += freq;
		wizardHtml += "</td><td align='right' id='lgfont'>&nbsp;Skew&nbsp;</td><td align='left' id='lgfont'>";
		wizardHtml += skew;
		wizardHtml += "</td></tr>";
		wizardHtml += "<tr><td align='right' id='xlgfont'>&nbsp;</td><td align='right' id='lgfont'>&nbsp;Rx&nbsp;</td><td align='left' id='lgfont'>";
		wizardHtml += lnb;
		wizardHtml += "</td><td align='right' id='lgfont'>&nbsp;Band&nbsp;</td><td align='left' id='lgfont'>";
		wizardHtml += band;
		wizardHtml += "</td><td align='right' id='lgfont'>&nbsp;Tx Pol&nbsp;</td><td align='left' id='lgfont'>";
		wizardHtml += txpol;
		wizardHtml += "</td><td>&nbsp;</td><td>&nbsp;</td></tr>";
		wizardHtml += "<tr><td colspan='7'>&nbsp;</td></tr>";
		wizardHtml += "<tr><td colspan='7'>&nbsp;</td></tr>";
	}

	if (errDesc != null && errDesc.length > 1) {

		if (errDesc.indexOf('Within') != -1) {
			wizardHtml += "<tr><td align='center' id='xlgfont' colspan='7'>Error:&nbsp;";
			wizardHtml += errDesc.fontcolor('red');
		} else {
			wizardHtml += "<tr><td align='center' id='xlgfont' colspan='7'>Warning:&nbsp;";
			wizardHtml += errDesc.fontcolor('orange');
		}

		wizardHtml += "</td></tr>";
		wizardHtml += "<tr><td colspan='7'>&nbsp;</td></tr>";
		wizardHtml += "<tr><td align='center' id='lgfont' colspan='7'>Either move your vessel or try a different satellite. <br>";

		if (modemStatus == 'OFF') {
			if (errDesc.indexOf('Within') != -1) {
				btnName = 'Exit';
			} else if (isOpenAm == 1) {
				btnName = 'Adjust Antenna';
			} else {
				btnName = 'Next';
			}
		}

		wizardHtml += "When you are ready, click ";
		wizardHtml += btnName;
		wizardHtml += " button</td></tr>";
	}

	wizardHtml += "<tr><td colspan='7'>&nbsp;</td></tr>";
	wizardHtml += "<tr><td colspan='7'>&nbsp;</td></tr>";

	if (modemStatus == 'ON') {
		wizardHtml += "<tr><td align='right' colspan='7'><button type='button' class='hbtnlg' onClick='doAutoTrim();'><span id='lgfont'>Auto Trim</span></button></td></tr>";
	} else if (modemStatus == 'OFF') {
		if (errDesc != null && errDesc.length > 1) {
			wizardHtml += "<tr><td align='right' colspan='7'><button type='button' class='hbtnmd0' onClick='startWizard();'><span id='lgfont'>Exit</span></button></td></tr>";
		} else if (isOpenAm == 1) {
			wizardHtml += "<tr><td align='right' colspan='3'><span id='xlgfont'>Next? &nbsp;</span></td><td colspan='4' align='left'>&nbsp;<button type='button' class='hbtlg' onClick='showExitMsg();'><span id='lgfont'>Correct Params</span></button>&nbsp&nbsp;<button type='button' class='hbtlg' onClick='manualMoveAnt();'><span id='lgfont'>Adjust Antenna</span></button></td></tr>";
		} else {
			wizardHtml += "<tr><td align='right' colspan='3'><span id='xlgfont'>Next? &nbsp;</span></td><td colspan='4' align='left'>&nbsp;<button type='button' class='hbtlg' onClick='selectSat();;'><span id='lgfont'>Select Satellite</span></button>&nbsp&nbsp;<button type='button' class='hbtlg' onClick='manualMoveAnt();'><span id='lgfont'>Adjust Antenna</span></button></td></tr>";
		}
	}

	wizardHtml += "</table>";

	stopSpin();
	errDesc = null; //reset

	var d = document.getElementById('wizarddiv');
	d.innerHTML = wizardHtml;
}

/*
function ShowChoice(){


var wizardHtml="<table cellspacing='0' cellpadding='0'>";
wizardHtml+="<tr><td>&nbsp;</td></tr>";
wizardHtml+="<tr><td>&nbsp;</td></tr>";
wizardHtml+="<tr>";
wizardHtml+="    <td align='right'><span id='xlgfont'>Next? &nbsp;</span></td><td colspan='6' align='left'>&nbsp;<button type='button' class='hbtlg' onClick='selectSat();'><span id='lgfont'>Select Satellite</span></button>&nbsp&nbsp;<button type='button' class='hbtlg' onClick='manualMoveAnt();'><span id='lgfont'>Adjust Antenna</span></button></td>";
wizardHtml+="</tr>";
wizardHtml+="<tr><td>&nbsp;</td></tr>";
wizardHtml+="<tr><td>&nbsp;</td></tr>";
wizardHtml+="</table>";

var d = document.getElementById('wizarddiv');
d.innerHTML = wizardHtml;

}

/*
function showLiveData(){

setLiveData();

var wizardHtml="<table cellspacing='0' cellpadding='0'>";

wizardHtml+="<tr><td>&nbsp;</td></tr>";
wizardHtml+="<tr><td align='left'><table>";
wizardHtml+="<tr><td align='right' id='lgfont'>Azimuth:&nbsp;</td><td align='left' id='lgfont'>";
wizardHtml+=az;
wizardHtml+="</td><td>&nbsp;</td><td align='right' id='lgfont'>Elevation:&nbsp;</td><td align='left' id='lgfont'>";
wizardHtml+=el;
wizardHtml+="</td><td>&nbsp;</td><td align='right' id='lgfont'>Cross Level:&nbsp; <td align='left' id='lgfont'>";
wizardHtml+=cl;
wizardHtml+="</td></tr>";
wizardHtml+="<tr><td align='right' id='lgfont'>AGC:&nbsp;</td><td align='left' id='lgfont'>";
wizardHtml+=agc;
wizardHtml+="</td><td>&nbsp;</td><td align='right' id='lgfont'>Tracking:&nbsp;</td><td align='left' id='lgfont'>";
wizardHtml+=tracking;
wizardHtml+="</td><td>&nbsp;</td><td align='right' id='lgfont'>Modem Rx:&nbsp; <td align='left' id='lgfont'>";
wizardHtml+=modemStatus;
wizardHtml+="</td></tr>";
wizardHtml+="</table></td></tr>";

wizardHtml+="<tr><td>&nbsp;</td></tr>";
if (modemStatus == 'ON'){
wizardHtml+="<tr><td align='right'><button type='button' class='hbtnlg' onClick='doAutoTrim();'><span id='lgfont'>Auto Trim</span></button></td></tr>";
}else{
wizardHtml+="<tr><td align='right'><button type='button' class='hbtnmd0' onClick='cleanUpLiveData();startWizard();'><span id='lgfont'>Exit</span></button></td></tr>";
}

wizardHtml+="</table>";

var d = document.getElementById('livedatadiv');
d.innerHTML = wizardHtml;

tlv=setTimeout('showLiveData()', 500);
}
 */

function showLiveData() {

	setLiveData();

	var wizardHtml = "<table cellspacing='0' cellpadding='0'>";

	wizardHtml += "<tr><td>&nbsp;</td></tr>";
	wizardHtml += "<tr><td>&nbsp;</td></tr>";
	if (modemStatus == 'ON') {
		wizardHtml += "<tr><td align='right'><button type='button' class='hbtnlg' onClick='doAutoTrim();'><span id='lgfont'>Auto Trim</span></button></td></tr>";
	} else {
		wizardHtml += "<tr><td align='right'><button type='button' class='hbtnmd0' onClick='cleanUpLiveData();startWizard();'><span id='lgfont'>Exit</span></button></td></tr>";
	}
	wizardHtml += "</table>";

	var d = document.getElementById('livedatadiv');
	d.innerHTML = wizardHtml;

	tlv = setTimeout('showLiveData()', 500);
}

function manualMoveAnt() {

	var wizardHtml = "<table cellspacing='0' cellpadding='0'>";
	wizardHtml += "<tr><td>&nbsp;</td></tr>";
	wizardHtml += "<tr><td>&nbsp;</td></tr>";
	wizardHtml += "<tr><td align='center' id='xlgfont'>Please click arrow buttons to adjust azimuth and <br> elevation. Once modem Rx is locked, click Next button</td></tr>";
	wizardHtml += "<tr><td>&nbsp;</td></tr>";
	wizardHtml += "<tr><td align='center' valign='center'>";
	wizardHtml += "	   <button type='button' class='btnsqr' onClick='goSubmit(3);' onmousedown='handleMouseDown(3);'  onmouseup='handleMouseUp();' OnKeyPress='handleKeyPress(event,3);'><img src='image/arrow_left.png' id='arrow3' name='arrow3' border='0' title='AZ Counter Clockwise 0.3 deg'></button>";
	wizardHtml += "     <button type='button' class='btnsqr' onClick='goSubmit(2);' onmousedown='handleMouseDown(2);'  onmouseup='handleMouseUp();' OnKeyPress='handleKeyPress(event,2);'><img src='image/arrow_right.png' id='arrow2' name='arrow2' border='0' title='AZ Clockwise 0.3 deg'></button>";
	wizardHtml += "	   <button type='button' class='btnsqr' onClick='goSubmit(4);' onmousedown='handleMouseDown(4);'  onmouseup='handleMouseUp();' OnKeyPress='handleKeyPress(event,4);'><img src='image/arrow_up.png' id='arrow4' name='arrow4' border='0' title='EL Up 0.3 deg'></button>";
	wizardHtml += "	   <button type='button' class='btnsqr' onClick='goSubmit(5);' onmousedown='handleMouseDown(5);'  onmouseup='handleMouseUp();' OnKeyPress='handleKeyPress(event,5);'><img src='image/arrow_dn.png' id='arrow5' name='arrow5' border='0' title='EL Down 0.3 deg'></button>";
	wizardHtml += "</td></tr>";
	wizardHtml += "</table>";

	var d = document.getElementById('wizarddiv');
	d.innerHTML = wizardHtml;

	showLiveData();
}

function doAutoTrim() {

	autoTrim();
	setTimeout('cleanUpLiveData()', 1500);
	setTimeout('loadAutoTrimThrsParams()', 1500);
	setTimeout('showAutoTrimed()', 3000);
}

function showAutoTrimed() {

	var wizardHtml = "<table cellspacing='0' cellpadding='0'>";

	wizardHtml += "<tr><td align='left' colspan='2' id='xlgfont'><h3>Trimed</h3></td></tr>";
	wizardHtml += "<tr><td align='right' id='lgfont'>Elevation:&nbsp;</td>";
	wizardHtml += "   <td align='left' id='lgfont'>";
	wizardHtml += trimel;
	wizardHtml += "   </td>";
	wizardHtml += "</tr>";
	//wizardHtml+="<tr><td align='right'>CL&nbsp;</td>";
	//wizardHtml+="  <td align='left'>";
	//wizardHtml+=trimcl;
	//wizardHtml+"   </td>";
	//wizardHtml+="</tr>";
	wizardHtml += "<tr><td align='right' id='lgfont'>Azimuth:&nbsp;</td>";
	wizardHtml += "   <td align='left' id='lgfont'>";
	wizardHtml += trimaz;
	wizardHtml += "   </td>";
	wizardHtml += "</tr>";
	wizardHtml += "<tr><td colspan='2'>&nbsp;</td></tr>";
	wizardHtml += "<tr><td>&nbsp;</td></tr>";
	wizardHtml += "<tr><td>&nbsp;</td></tr>";
	wizardHtml += "<tr><td align='right' colspan='2'><button type='button' class='hbtnlg' onClick='doAutoThrshold();'><span id='lgfont'>Auto Thrs</span></button></td></tr>";
	wizardHtml += "</table>";

	var d = document.getElementById('wizarddiv');
	d.innerHTML = wizardHtml;
}

function doAutoThrshold() {

	if (autoThrs()) {

		var wizardHtml = "<table cellspacing='0' cellpadding='0'>";
		wizardHtml += "<tr><td>&nbsp;</td></tr>";
		wizardHtml += "<tr><td>&nbsp;</td></tr>";
		wizardHtml += "<tr><td align='center'><span id='xlgfont'>Calculating.........Please Wait</span></td></tr>";
		wizardHtml += "</table>";

		var d = document.getElementById('wizarddiv');
		d.innerHTML = wizardHtml;

		startSpin();
		setTimeout('loadAutoTrimThrsParams()', 2000);
		setTimeout('showAutoThrsholded()', 3000);
	}

}

function showAutoThrsholded() {

	stopSpin();

	var wizardHtml = "<table cellspacing='0' cellpadding='0'>";
	wizardHtml += "<tr><td>&nbsp;</td></tr>";
	wizardHtml += "<tr><td>&nbsp;</td></tr>";
	wizardHtml += "<tr><td align='right' id='lgfont'>Threshold calculated:&nbsp;</td>";
	wizardHtml += "  <td align='left' id='lgfont'>";
	wizardHtml += thrs;
	wizardHtml += "  </td>";
	wizardHtml += "</tr>";
	wizardHtml += "<tr><td>&nbsp;</td></tr>";
	wizardHtml += "<tr><td>&nbsp;</td></tr>";
	wizardHtml += "<tr><td>&nbsp;</td></tr>";

	if (isgx == 'true') { // Core Module takes care of Copol/Xpol and P1Db tests
		wizardHtml += "<tr><td align='right'><button type='button' class='hbtnmd0' onClick='finish();'><span id='lgfont'>Next</span></button></td></tr>";
	} else {
		wizardHtml += "<tr><td align='right' colspan='2'><button type='button' class='hbtlg' onClick='performTest();'><span id='lgfont'>Perform Test</span></button></td></tr>";
	}

	wizardHtml += "</table>";

	var d = document.getElementById('wizarddiv');
	d.innerHTML = wizardHtml;
}

function performTest() {

	cleanUpLiveData();

	var wizardHtml = "<table cellspacing='0' cellpadding='0'>";
	wizardHtml += "<tr><td>&nbsp;</td></tr>";
	wizardHtml += "<tr><td>&nbsp;</td></tr>";
	wizardHtml += "<tr><td align='center' id='xlgfont'>Please call your service provider for CoPol / XPol test <br> and for P1Db compression test</td></tr>";
	wizardHtml += "<tr><td>&nbsp;</td></tr>";
	wizardHtml += "<tr><td align='right'><button type='button' class='hbtnmd0' onClick='finish();'><span id='lgfont'>Next</span></button></td></tr>";
	wizardHtml += "</table>";

	var d = document.getElementById('wizarddiv');
	d.innerHTML = wizardHtml;
}

function finish() {

	var wizardHtml = "<table cellspacing='0' cellpadding='0'>";
	wizardHtml += "<tr><td>&nbsp;</td></tr>";
	wizardHtml += "<tr><td>&nbsp;</td></tr>";
	wizardHtml += "<tr><td id='xlgfont'>Congratulations. Your antenna is configurated properly.</td></tr>";
	wizardHtml += "<tr><td>&nbsp;</td></tr>";
	wizardHtml += "<tr><td id='lgfont'>Now, click &nbsp;<button type='button' class='btnmd' id='dnbtn' name='dnbtn' onClick='downloadCfg();'>Download</button>&nbsp;to save INI file</td><tr>";
	wizardHtml += "<tr><td>&nbsp;</td></tr>";

	if (wizard == 'OFF') {
		wizardHtml += "<tr><td align='right'><button type='button' class='hbtnmd0' onClick='startWizard();'><span id='lgfont'>Finish</span></button></td></tr>";
	} else {
		wizardHtml += "<tr><td align='right'><button type='button' class='hbtnmd0' onClick='goLogin();'><span id='lgfont'>Finish</span></button></td></tr>";
	}

	wizardHtml += "</table>";

	var d = document.getElementById('wizarddiv');
	d.innerHTML = wizardHtml;

	//if(wizard == 'ON'){
	//	setWizardOff();
	//}
}

function populateSearchParams() {

	var url = 'cgi-bin/getSearchParams';
	var xmlhttp = parent.getAjaxReqObj();

	xmlhttp.open('GET', url, false);
	xmlhttp.send(null);

	if (xmlhttp.readyState == 4) {
		if (xmlhttp.status == 200) {
			satLongtNamesSel = trimLeadingBlankElements(xmlhttp.responseText, '|');

		} else {
			xmlhttp.abort();
		}
	}
}

function selectSat() {

	populateSearchParams();

	var longtNames = satLongtNamesSel.split(";");

	if (longtNames == null || (longtNames[0] != null && longtNames[0].length == 0)) { // need to add a satellite

		var wizardHtml = "<table cellspacing='0' cellpadding='0'>";
		wizardHtml += "<tr><td colspan='5'><div id='addeditdiv' name='addeditdiv'></div></tr>";
		wizardHtml += "</table>";

		var d = document.getElementById('wizarddiv');
		d.innerHTML = wizardHtml;

		addSat();

	} else {

		var wizardHtml = "<table cellspacing='0' cellpadding='0'>";
		var wizardHtml = "<tr><td align='left' colspan='5'><span id='xlgfont'>Satellite Selection</span></td></tr>";
		wizardHtml += "<tr><td>&nbsp;&nbsp;&nbsp;&nbsp;</td><td align='left' colspan='1'>";
		wizardHtml += "<SELECT id='satlist' name='satlist' size='1' onchange='editSatParam()'>";
		wizardHtml += "<OPTION>Select Satellite</OPTION>";

		longtNames.sort();

		for (i = 0; i < longtNames.length; i++) {
			var pairLongtNm = longtNames[i].split("^");
			if (pairLongtNm != null && pairLongtNm[1] != null && pairLongtNm[1].length > 3) {
				wizardHtml += "<OPTION value='";
				wizardHtml += pairLongtNm[2];
				wizardHtml += "'>";
				wizardHtml += pairLongtNm[0];
				wizardHtml += "</OPTION>";
			}
		}

		wizardHtml += "</SELECT></td>";
		wizardHtml += "<td>&nbsp;&nbsp;&nbsp;&nbsp;</td></tr>";
		wizardHtml += "<tr><td>&nbsp;</td></tr>";
		wizardHtml += "<tr><td align='right' colspan='5'><p><span id='lgfont'>If you do not see a dropdown list or your desired satellite is <br>not in the dropdown list, click </span> <button type='button' class='hbtnmd0' onClick='addSat();'><span id='lgfont'>Add</span></button>&nbsp; <span id='lgfont'> to add a satellite</span></td><tr>";
		wizardHtml += "<td>&nbsp;&nbsp;&nbsp;&nbsp;</td></tr>";
		wizardHtml += "</table>";
		wizardHtml += "<hr class='grnhr'><p>";
		wizardHtml += "<table cellspacing='0' cellpadding='0'>";
		wizardHtml += "<tr><td colspan='5'><div id='addeditdiv' name='addeditdiv'></div></tr>";
		wizardHtml += "</table>";

		var d = document.getElementById('wizarddiv');
		d.innerHTML = wizardHtml;
	}
}

function addSat() {

	var wizardHtml = "<table cellspacing='0' cellpadding='0'>";

	wizardHtml += "  <tr><td align='left' colspan='2'><span id='xlgfont'>Add Satellite</span></td></tr>";
	wizardHtml += "   <tr>";
	wizardHtml += "        <td align='right' id='lgfont'>Satellite Name&nbsp;</td>";
	wizardHtml += "	    <td align='left' id='lgfont'><input id='satname' name='satname' value='' size='25' maxlength='30'></td>";
	wizardHtml += "   </tr>";
	wizardHtml += "   <tr>";
	wizardHtml += "		<td align='right' id='lgfont'>Longitude&nbsp;</td>";
	wizardHtml += "	    <td align='left' id='mdfont'><input id='satlongt' name='satlongt' value='' size='5' maxlength='5'>";
	wizardHtml += "		   <select id='satsphere' name='satsphere'>";
	wizardHtml += "    			<option value='E'>E</option>";
	wizardHtml += "    			<option value='W' selected>W</option>";
	wizardHtml += "		   </select>";
	wizardHtml += "	   </td>";
	wizardHtml += "	</tr>";
	wizardHtml += "	<tr> ";
	wizardHtml += "		<td align='right' id='lgfont'>Freqency&nbsp;</td>";
	wizardHtml += "	    <td align='left' id='lgfont'><input id='freq' name='freq' value='1234.567' size='10' maxlength='10'>&nbsp;MHz</td>";
	wizardHtml += "	</tr>";
	wizardHtml += "	<tr>";
	wizardHtml += "	   <td align='right' id='lgfont'>Skew&nbsp;</td>";
	wizardHtml += "       <td align='left' id='lgfont'><input id='skew' name='skew' value='0' size='10' maxlength='5'>&nbsp;deg</td>";
	wizardHtml += "	</tr>";
	wizardHtml += "  <tr>";
	wizardHtml += " 	    <td align='right' id='lgfont'>Tx Polarity&nbsp;</td>";
	wizardHtml += " 	    <td align='left' id='lgfont'>";
	wizardHtml += " 	        <select id='txpol' name='txpol'>";
	wizardHtml += "     			<option value='H'>HORZ</option>";
	wizardHtml += "    			<option value='V'>VERT</option>";
	wizardHtml += "    			<option value='L'>LHCP</option>";
	wizardHtml += "     			<option value='R'>RHCP</option>";
	wizardHtml += "     		</select>";
	wizardHtml += "     	</td>";
	wizardHtml += "    </tr>";
	wizardHtml += "    <tr>";
	wizardHtml += " 		<td align='right' id='lgfont'>Band&nbsp;</td>";
	wizardHtml += " 	    <td align='left' id='lgfont'>";
	wizardHtml += " 		    <select id='band' name='band'>";
	wizardHtml += "     			<option value='1'>1</option>";
	wizardHtml += "     			<option value='2' selected>2</option>";
	wizardHtml += "     			<option value='3'>3</option>";
	wizardHtml += "     			<option value='4'>4</option>";
	wizardHtml += " 		   </select>";
	wizardHtml += "		</td>";
	wizardHtml += "	</tr>";
	wizardHtml += "	<tr>";
	wizardHtml += "	  <td align='right' id='lgfont'>Rx&nbsp;</td>";
	wizardHtml += "	  <td align='left' id='lgfont'><input type='radio' id='lnb' name='lnb' value='XPOL' checked> XPol &nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp; <input type='radio' id='lnb' name='lnb' value='COPOL'>CoPol</td>";
	wizardHtml += "	</tr>";
	wizardHtml += "	<tr><td colspan=2>&nbsp;</td></tr>";
	wizardHtml += "	<tr>";
	wizardHtml += "		 <td colspan=2>&nbsp;</td>";
	wizardHtml += "	     <td align='right'><button type='button' class='hbtnmd0' onClick='if (isValidSat() && setSatParams()){goAutoSearch(1);}'><span id='lgfont'>Next</span></button></td>";
	wizardHtml += "	</tr>";
	wizardHtml += "</table>";

	var d = document.getElementById('addeditdiv');
	d.innerHTML = wizardHtml;

}

function isValidSat() {

	var satlongt = document.getElementById('satlongt').value;
	var satname = document.getElementById('satname').value;

	if (satlongt == null || satlongt.length == 0) {
		alert('satellite longitude is missing');
		return false;
	} else if (satname == null || satname.length == 0) {
		alert('satellite name is missing');
		return false;
	}

	return true;
}

function editSatParam() {

	if (!populateSelSat()) {

		return false;

	} else {

		var wizardHtml = "<table cellspacing='0' cellpadding='0'>";

		wizardHtml += "  <tr><td align='left' id='xlgfont'>Edit Satellite</td></tr>";
		wizardHtml += "   <tr>";
		wizardHtml += "       <td align='right' id='lgfont'>Satellite Name&nbsp;</td>";
		wizardHtml += "	    <td align='left' id='lgfont'><input id='satname' name='satname' value='";
		wizardHtml += satname;
		wizardHtml += "' size='25' maxlength='30'></td>";
		wizardHtml += "   </tr>";
		wizardHtml += "   <tr>";
		wizardHtml += "		<td align='right' id='lgfont'>Longitude&nbsp;</td>";
		wizardHtml += "	    <td align='left' id='lgfont'><input id='satlongt' name='satlongt' value='";
		wizardHtml += satlongt;
		wizardHtml += "' size='5' maxlength='5'>";
		wizardHtml += "		   <select id='satsphere' name='satsphere'>";
		wizardHtml += "    			<option value='W'>W</option>";
		wizardHtml += "    			<option value='E'>E</option>";
		wizardHtml += "		   </select>";
		wizardHtml += "	   </td>";
		wizardHtml += "	</tr>";
		wizardHtml += "	<tr> ";
		wizardHtml += "		<td align='right' id='lgfont'>Freqency&nbsp;</td>";
		wizardHtml += "	    <td align='left' id='lgfont'><input id='freq' name='freq' value='";
		wizardHtml += freq;
		wizardHtml += ".";
		wizardHtml += baud;
		wizardHtml += "' size='10' maxlength='10'>&nbsp;MHz</td>";
		wizardHtml += "	</tr>";
		wizardHtml += "	<tr>";
		wizardHtml += "	   <td align='right' id='lgfont'>Skew&nbsp;</td>";
		wizardHtml += "       <td align='left' id='lgfont'><input id='skew' name='skew' value='";
		wizardHtml += skew;
		wizardHtml += "' size='10' maxlength='5'>&nbsp;deg</td>";
		wizardHtml += "	</tr>";
		wizardHtml += "  <tr>";
		wizardHtml += " 	    <td align='right' id='lgfont'>Tx Polarity&nbsp;</td>";
		wizardHtml += " 	    <td align='left' id='lgfont'>";
		wizardHtml += " 	        <select id='txpol' name='txpol'>";
		wizardHtml += "     			<option value='H' selected>HORZ</option>";
		wizardHtml += "    			<option value='V'>VERT</option>";
		wizardHtml += "    			<option value='L'>LHCP</option>";
		wizardHtml += "     			<option value='R'>RHCP</option>";
		wizardHtml += "     		</select>";
		wizardHtml += "     	</td>";
		wizardHtml += "    </tr>";
		wizardHtml += "    <tr>";
		wizardHtml += " 		<td align='right' id='lgfont'>Band&nbsp;</td>";
		wizardHtml += " 	    <td align='left' id='lgfont'>";
		wizardHtml += " 		    <select id='band' name='band'>";
		wizardHtml += "     			<option value='1'>1</option>";
		wizardHtml += "     			<option value='2' selected>2</option>";
		wizardHtml += "     			<option value='3'>3</option>";
		wizardHtml += "     			<option value='4'>4</option>";
		wizardHtml += " 		   </select>";
		wizardHtml += "		</td>";
		wizardHtml += "	</tr>";
		wizardHtml += "	<tr>";
		wizardHtml += "	  <td align='right' id='lgfont'>Rx&nbsp;</td>";
		wizardHtml += "	  <td align='left' id='lgfont'><input type='radio' id='lnb' name='lnb' value='XPOL' checked> XPol &nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp; <input type='radio' id='lnb' name='lnb' value='COPOL'>CoPol</td>";
		wizardHtml += "	</tr>";
		wizardHtml += "	<tr><td colspan=2>&nbsp;</td></tr>";
		wizardHtml += "	<tr>";
		wizardHtml += "		 <td colspan=2>&nbsp;</td>";
		wizardHtml += "	     <td align='right'><button type='button' class='hbtnmd0' onClick='if(setSatParams()){goAutoSearch(2);}'><span id='lgfont'>Next</span></button></td>";
		wizardHtml += "	</tr>";
		wizardHtml += "</table>";

		var d = document.getElementById('addeditdiv');
		d.innerHTML = wizardHtml;

		numStatusUpate = 0;
		populateEditSat();
	}
}

function populateSelSat() {

	satindex = getSelValue(document.getElementById('satlist'));

	var url = 'cgi-bin/getFavSatParams';
	var urlParams = 'satindex='.concat(satindex);
	var xmlhttp = getAjaxReqObj();
	var paramVals,
	spairs;

	xmlhttp.open('POST', url, false);
	xmlhttp.setRequestHeader("Content-type", "application/x-www-form-urlencoded");
	xmlhttp.send(urlParams);

	if (xmlhttp.readyState == 4) {
		if (xmlhttp.status == 200) {
			paramVals = null;
			try {
				paramVals = xmlhttp.responseText;
				if (paramVals != null && paramVals.indexOf('ERRORS') != -1) {
					return false;
				}
			} catch (e) {
				//
			}
		} else {
			xmlhttp.abort();
			paramVals = null;
			return false
		}
	}

	if (paramVals != null) {

		spairs = paramVals.split(';');

		for (i = 0; i < spairs.length; i++) {

			var pairStr = spairs[i];
			var pair = pairStr.split('=');

			if (pair[0] == 'long') {
				satlongt = pair[1];
			} else if (pair[0] == 'sphere') {
				satsphere = pair[1];
			} else if (pair[0] == 'satname') {
				satname = pair[1];
			} else if (pair[0] == 'spattern') {
				spattern = pair[1];
			} else if (pair[0] == 'freq') {
				freq = pair[1];
			} else if (pair[0] == 'skew') {
				skew = pair[1];
			} else if (pair[0] == 'txpol') {
				txpol = pair[1];
			} else if (pair[0] == 'band') {
				band = pair[1];
			} else if (pair[0] == 'lnb') {
				lnb = pair[1];
			}
		}
	}

	return true;
}
