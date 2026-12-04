/***************************************************************************
//! 
//! sysStatusHtml.js
//! 
//! define variables and functions for hardware profile management
//!
//! author: Fwu
//!
//! created: 3/27/2012
//! last updated: 5/15/2013
//! 
//! Copyright Notice
//! All Rights Reserved. The information contained in this document is proprietary to
//! Sea Tel, Inc. This document may not be reproduced or distributed in any form
//! without prior consent of Sea Tel, Inc.  
//! Copyright � 2011 Sea Tel, Inc is doing business as Cobham SATCOM.  
***************************************************************************/
function writeStatusDesc() {
    if ( selant == undefined ) {
        var selant = "PRIMARY_REFLECTOR";
    }
    
    var bullet;
    var sysStatusHtml = "<table class='tb'>";

    sysStatusHtml += "  <tr><td align='center' colspan='3'>&nbsp;</td></tr>";
    sysStatusHtml += "  <tr><td align='center' colspan='3'><h1>System Status</h1></td></tr>";
    sysStatusHtml += "  <tr><td align='center' colspan='3'>&nbsp;</td></tr>";

    // headers for system and ship
    sysStatusHtml += " <tr>";
    sysStatusHtml += "	  <td>&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;</td>";
    sysStatusHtml += "      <td align='left' id='subtitle'>System</td>";
    sysStatusHtml += "	  <td align='left' id='subtitle'>Front Panel Led</td>";
    sysStatusHtml += " </tr>  ";

    sysStatusHtml += " <tr>";
    sysStatusHtml += "    <td>&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;</td>";

    // system
    sysStatusHtml += "    <td align='left'>";
    sysStatusHtml += "       <table>";

    if (modemlock == 'ON') {
        modemimg = getGrnledSrc();
        modemlockDesc = 'LOCKED';
    } else {
        modemimg = getRedledSrc();
        modemlockDesc = 'UNLOCKED';
    }

    sysStatusHtml += " <tr><td><img src='";
    sysStatusHtml += modemimg;
    sysStatusHtml += "' />";
    sysStatusHtml += "  </td><td>   ";
    sysStatusHtml += "  Modem Rx Lock:";
    sysStatusHtml += "  </td><td>   ";
    sysStatusHtml += modemlockDesc;
    sysStatusHtml += "  </td></tr> ";

    sysStatusHtml += " <tr><td><img src='";
    sysStatusHtml += txmuteimg;
    sysStatusHtml += "' />";
    sysStatusHtml += "  </td><td>   ";

    if (txmute == 'OFF') {
        txmuteimg = getGrnledSrc();
        sysStatusHtml += "   Tx Enabled&nbsp;";
    } else {
        txmuteimg = getRedledSrc();
        sysStatusHtml += "   Tx Mute On&nbsp;";
    }

    var isError = errors != 'NONE' && allErrors != null && allErrors.length > 10;
    if (isError) {
        errledimg = getRedledSrc();
    } else {
        errledimg = getGryledSrc();
    }

    sysStatusHtml += " <tr><td><img id='errLed' src='";
    sysStatusHtml += errledimg;
    sysStatusHtml += "' />";
    sysStatusHtml += "  </td><td>   ";
    sysStatusHtml += "<span style='color: #190707; font-size:16px'> Error: </span>&nbsp;";
    sysStatusHtml += "</td><td>";

    if (isError) {
        sysStatusHtml += "<a href='#' class='linkLarge' onclick='javascript:showHide()'><span style='color: #190707; font-size:16px'>";
        sysStatusHtml += sysErrorDisp.fontcolor('red');
        sysStatusHtml += "</span></a>";
    } else {
        sysStatusHtml += "<span style='color: #190707; font-size:16px'>";
        sysStatusHtml += sysErrorDisp;
        sysStatusHtml += "</span>";
    }

    sysStatusHtml += "</td></tr>";

    sysStatusHtml += "<tr><td>";
    sysStatusHtml += "&nbsp;&nbsp;&nbsp;&nbsp;";
    sysStatusHtml += "  </td><td>   ";
    sysStatusHtml += "Search Delay:";
    sysStatusHtml += "</td><td>";
    sysStatusHtml += srchdeplay;
    sysStatusHtml += "&nbsp;seconds</td></tr>";

    sysStatusHtml += "<tr><td>";
    sysStatusHtml += "&nbsp;&nbsp;&nbsp;&nbsp;";
    sysStatusHtml += "  </td><td>   ";
    sysStatusHtml += "  Sat Reference:";
    sysStatusHtml += "</td><td>";
    sysStatusHtml += satref;
    sysStatusHtml += "</td></tr>";

    if (iculock == 'ON') {
        lockerimg = getLockerSrc();
        iculockdesc = 'ON';
    } else {
        lockerimg = getUnlockerSrc();

        if (iculock == 'OFF') {
            iculockdesc = 'DISABLED';
        } else {
            iculockdesc = 'OFF for<br>maintenance';
        }
    }
    sysStatusHtml += " <tr style='height:22px;'><td><img src='";
    sysStatusHtml += lockerimg;
    sysStatusHtml += "' />";
    sysStatusHtml += "  </td><td>   ";
    sysStatusHtml += "  System lock: &nbsp;";
    sysStatusHtml += "  </td><td>   ";
    sysStatusHtml += iculockdesc;
    sysStatusHtml += "  </td></tr> ";


    sysStatusHtml += "  <tr><td colspan=2>&nbsp;</td></tr>";

    sysStatusHtml += "</table>";

    sysStatusHtml += " </td>";


    //front panel led
    sysStatusHtml += " <td>";
    sysStatusHtml += "       <table>";



    bullet = getImgSrcByClrCode(getImageColor(lederror, 'imgerror'));
    sysStatusHtml += " <tr><td><img id='imgerror' src='";
    sysStatusHtml += bullet;
    sysStatusHtml += "' />";
    sysStatusHtml += "        Error";
    sysStatusHtml += "  </td><td>&nbsp;</td>";

    bullet = getImgSrcByClrCode(getImageColor(ledtarget, 'imgtarget'));
    sysStatusHtml += " <td><img id='imgtarget' src='";
    sysStatusHtml += bullet;
    sysStatusHtml += "' />";
    sysStatusHtml += "        Target";
    sysStatusHtml += "  </td><td>&nbsp;</td></tr>";


    bullet = getImgSrcByClrCode(getImageColor(ledinit, 'imginit'));
    sysStatusHtml += " <tr><td><img id='imginit' src='";
    sysStatusHtml += bullet;
    sysStatusHtml += "' />";
    sysStatusHtml += "        Initializing";
    sysStatusHtml += "  </td><td>&nbsp;</td>";

    bullet = getImgSrcByClrCode(getImageColor(ledsearch, 'imgsearch'));
    sysStatusHtml += " <td><img id='imgsearch' src='";
    sysStatusHtml += bullet;
    sysStatusHtml += "' />";
    sysStatusHtml += "        Search";
    sysStatusHtml += "  </td><td>&nbsp;</td></tr>";

    bullet = getImgSrcByClrCode(getImageColor(ledpower, 'imgpower'));
    //bullet = getImgSrcByClrCode('grn'); 
    sysStatusHtml += " <tr><td><img id='imgpower' src='";
    sysStatusHtml += bullet;
    sysStatusHtml += "' />";
    sysStatusHtml += "        Power";
    sysStatusHtml += "  </td><td>&nbsp;</td>";

    bullet = getImgSrcByClrCode(getImageColor(ledtrack, 'imgtrack'));
    sysStatusHtml += " <td><img id='imgtrack' src='";
    sysStatusHtml += bullet;
    sysStatusHtml += "' />";
    sysStatusHtml += "        Tracking";
    sysStatusHtml += "  </td><td>&nbsp;</td></tr>";

    sysStatusHtml += "  <tr><td colspan=2>&nbsp;</td></tr>";
    sysStatusHtml += "  <tr><td colspan=2>&nbsp;</td></tr>";
    sysStatusHtml += "  <tr><td colspan=2>&nbsp;</td></tr>";
    sysStatusHtml += "  <tr><td colspan=2>&nbsp;</td></tr>";

    sysStatusHtml += "       </table>";
    sysStatusHtml += " </td>";

    // headers of satellite and antenna
    sysStatusHtml += "  <tr>";
    sysStatusHtml += "	 <td>&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;</td>";
    sysStatusHtml += "     <td align='left' id='subtitle'>Satellite</td>";
    sysStatusHtml += "     <td align='left' id='subtitle'>Ship</td>";
    sysStatusHtml += "  </tr>";

    sysStatusHtml += "  <tr>";
    sysStatusHtml += "    <td>&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;</td>";

    //satellite
    sysStatusHtml += "    <td align='left'>";

    sysStatusHtml += "<table>";
    sysStatusHtml += " <tr><td>";
    sysStatusHtml += " &nbsp;&nbsp;&nbsp;&nbsp;Name:";
    sysStatusHtml += "  </td><td>   ";
    sysStatusHtml += satname;
    sysStatusHtml += "  </td></tr>";
    sysStatusHtml += "  <tr><td>";
    sysStatusHtml += " &nbsp;&nbsp;&nbsp;&nbsp;Position:";
    sysStatusHtml += "  </td><td>   ";
    sysStatusHtml += satlongt;
    sysStatusHtml += " ";
    sysStatusHtml += satsphere;
    sysStatusHtml += " degree";
    sysStatusHtml += "  </td></tr>";
    sysStatusHtml += "  <tr><td>";
    sysStatusHtml += " &nbsp;&nbsp;&nbsp;&nbsp;Frequency:";
    sysStatusHtml += "  </td><td>   ";
    sysStatusHtml += freq;
    sysStatusHtml += "  </td></tr>";
    sysStatusHtml += "  <tr><td>";
    sysStatusHtml += " &nbsp;&nbsp;&nbsp;&nbsp;Skew:";
    sysStatusHtml += "  </td><td>   ";
    sysStatusHtml += skew;
    sysStatusHtml += "  </td></tr>";
    sysStatusHtml += "  <tr><td>";
    sysStatusHtml += " &nbsp;&nbsp;&nbsp;&nbsp;Band:";
    sysStatusHtml += "  </td><td>   ";
    sysStatusHtml += band;
    sysStatusHtml += "  </td></tr>";
    sysStatusHtml += "  <tr><td>";
    sysStatusHtml += " &nbsp;&nbsp;&nbsp;&nbsp;Tx Polarity:";
    sysStatusHtml += "  </td><td>   ";
    sysStatusHtml += txpol;
    sysStatusHtml += "  </td></tr>";
    sysStatusHtml += "  <tr><td>";
    sysStatusHtml += " &nbsp;&nbsp;&nbsp;&nbsp;Search Pattern:&nbsp;";
    sysStatusHtml += "  </td><td>   ";

    if (spattern != null && spattern.indexOf('_') != -1) {
        sysStatusHtml += spattern.replace('_', ' ');
    } else {
        sysStatusHtml += spattern;
    }

    sysStatusHtml += "  </td></tr>";
    sysStatusHtml += "  <tr><td>";
    sysStatusHtml += " &nbsp;&nbsp;&nbsp;&nbsp;Reflector:";
    sysStatusHtml += "  </td><td>   ";
    sysStatusHtml += selant.replace('_REFLECTOR', '');
    sysStatusHtml += "  </td></tr>";

    if (parent.getPolType() == 'linear-circular' || parent.getPolType() == 'linear') {
        sysStatusHtml += "  <tr><td>";
        sysStatusHtml += " &nbsp;&nbsp;&nbsp;&nbsp;Rx:";
        sysStatusHtml += "  </td><td>   ";
        sysStatusHtml += lnb;
        sysStatusHtml += "  </td></tr>";
    }

    sysStatusHtml += "  <tr><td>";
    sysStatusHtml += " &nbsp;&nbsp;&nbsp;&nbsp;Auto Threshold<br>&nbsp;&nbsp;&nbsp;&nbsp;Offset:";
    sysStatusHtml += "  </td><td>   ";
    sysStatusHtml += thrsvalue;
    sysStatusHtml += " </td></tr>";
    sysStatusHtml += "  <tr><td>";
    sysStatusHtml += " &nbsp;&nbsp;&nbsp;&nbsp;Threshold:";
    sysStatusHtml += "  </td><td>   ";
    sysStatusHtml += satthrs;
    sysStatusHtml += " </td></tr>";
    sysStatusHtml += "<tr><td colspan=2>";
    sysStatusHtml += "          &nbsp;";
    sysStatusHtml += "  </td></tr></table>   ";
    sysStatusHtml += "	</td>";

    //ship and Antenna
    sysStatusHtml += "    <td align='left'>";
    sysStatusHtml += "<table>";

    //ship
    sysStatusHtml += " <td align='left'>";

    sysStatusHtml += "<table>";
    sysStatusHtml += " <tr><td>";
    sysStatusHtml += "&nbsp;&nbsp;&nbsp;&nbsp;Latitude:";
    sysStatusHtml += "  </td><td>   ";
    sysStatusHtml += shplat;
    sysStatusHtml += " degree";
    sysStatusHtml += "  </td></tr>";
    sysStatusHtml += "  <tr><td>";
    sysStatusHtml += "&nbsp;&nbsp;&nbsp;&nbsp;Longitude:";
    sysStatusHtml += "  </td><td>";
    sysStatusHtml += shplongt;
    sysStatusHtml += " degree";
    sysStatusHtml += "  </td></tr>";
    sysStatusHtml += "  <tr><td colspan=2>&nbsp;</td></tr>";


    // antenna
    sysStatusHtml += " <tr><td align='left' colspan='2' id='subtitle'>Antenna</tr>";
    sysStatusHtml += "  <tr><td>";
    sysStatusHtml += " &nbsp;&nbsp;&nbsp;&nbsp;Cross Level:";
    sysStatusHtml += "  </td><td>   ";
    sysStatusHtml += cl;
    sysStatusHtml += " degree";
    sysStatusHtml += "  </td></tr>";

    if (parent.getPolType() == 'linear') {
        sysStatusHtml += "  <tr><td>";
        sysStatusHtml += "&nbsp;&nbsp;&nbsp;&nbsp;Linear Polang:";
        sysStatusHtml += "  </td><td>   ";
        sysStatusHtml += lpolang;
        sysStatusHtml += " degree";
        sysStatusHtml += "  </td></tr>";
    } else if (parent.getPolType() == 'circular-selectable') {
        sysStatusHtml += "  <tr><td>";
        sysStatusHtml += " &nbsp;&nbsp;&nbsp;&nbsp;Circular Polang:";
        sysStatusHtml += "  </td><td>   ";
        sysStatusHtml += cpolang;
        sysStatusHtml += " degree";
        sysStatusHtml += "  </td></tr>";
    } else if (parent.getPolType() == 'linear-circular') {
        sysStatusHtml += "  <tr><td>";
        sysStatusHtml += "&nbsp;&nbsp;&nbsp;&nbsp;Linear Polang:";
        sysStatusHtml += "  </td><td>   ";
        sysStatusHtml += lpolang;
        sysStatusHtml += " degree";
        sysStatusHtml += "  </td></tr>";
        sysStatusHtml += "  <tr><td>";
        sysStatusHtml += " &nbsp;&nbsp;&nbsp;&nbsp;Circular Polang:";
        sysStatusHtml += "  </td><td>   ";
        sysStatusHtml += cpolang;
        sysStatusHtml += " degree";
        sysStatusHtml += "  </td></tr>";
    }

    sysStatusHtml += "  <tr><td colspan=2>&nbsp;</td></tr>";
    sysStatusHtml += "  <tr><td colspan=2>&nbsp;</td></tr>";
    sysStatusHtml += "  <tr><td colspan=2>&nbsp;</td></tr>";
    sysStatusHtml += "  <tr><td colspan=2>&nbsp;</td></tr>";
    sysStatusHtml += "  <tr><td colspan=2>&nbsp;</td></tr>";
    sysStatusHtml += "  <tr><td colspan=2>&nbsp;</td></tr>";

    sysStatusHtml += "</table>";
    sysStatusHtml += "	</td>";

    sysStatusHtml += "  </tr>";
    sysStatusHtml += "</table>";

    var d = document.getElementById('sysStatus');
    d.innerHTML = sysStatusHtml;

    if (allErrors != null && allErrors.length > 10) {

        var floatHtml = "<table><tr><td align='left'>&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;<a href='javascript:clearErrorAll()' class='linkblue'>Clear All</a></td>";
        floatHtml += "<td align='right'><a href='javascript:showHide()' class='linkblue'>Close&nbsp;&nbsp;</a></td></tr>";
        floatHtml += "<tr><td colspan='2'>&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;</td></tr>";

        var lastBarPos = allErrors.lastIndexOf('|');
        if (lastBarPos != -1) {
            var strAfterlastBar;
            try {
                strAfterlastBar = allErrors.substring(lastBarPos + 1, lastBarPos + 2);
            } catch (e) {
                //OK if nothing after last bar
            }
            if (strAfterlastBar == null || strAfterlastBar.length < 1) {
                allErrors = allErrors.substring(0, allErrors.length - 1); // remove last bar to avoid last array element as empty when allErrors are parsed 
            }
        }

        var posbar = allErrors.indexOf('|');
        if (posbar != -1 && posbar != allErrors.length) {

            errNumMsgs = allErrors.split('|');

            for (i = 0; i < errNumMsgs.length; i++) {
                if (errNumMsgs[i].length > 5) { //if not empty error string  - Error 1020: Approach blockage zone 
                    //                           - Error 1052: 36:1 Synchro Gyro Is Not Properly Connected 
                    floatHtml += getFloatHtml(errNumMsgs[i]);
                }
            }

        } else {
            errNumMsgs[0] = allErrors; // assign to errNumMsgs for use later
            floatHtml += getFloatHtml(allErrors);
        }

        floatHtml += "</table>";

        var d = document.getElementById('errmsg');
        d.innerHTML = floatHtml;

    } else {
        noShow();
    }
}