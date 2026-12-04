/***************************************************************************
//! 
//! sysStatus.js
//! 
//! define variables and functions for System Status
//!
//! author: Fwu
//!
//! created: 4/13/2011
//! last updated: 6/5/2013
//! 
//! Copyright Notice
//! All Rights Reserved. The information contained in this document is proprietary to
//! Sea Tel, Inc. This document may not be reproduced or distributed in any form
//! without prior consent of Sea Tel, Inc.  
//! Copyright � 2011 Sea Tel, Inc is doing business as Cobham SATCOM.  
***************************************************************************/
var t = 0;
var t1 = 0;
var t2 = 0;
var t3 = 0;
var t4 = 0;
var reqInterval = 1000;
var reqCount = 0;
var iculock;
var iculockdesc = 'DISABLED';
var modemlockDesc = 'UNLOCKED';
var modemlock, satref, txmute, errors, errMsz, srchdeplay, shplat, shplongt, shphdg, shpgps, satname, satlongt, satsphere, freq, skew, band, txpol, spattern, selant, lnb, satagc, satthrs, thrsvalue, az, el, cl, cpolang, lpolang, relang;

//LED
var errComponents, ledColor, ledStatus, flashFreq, allErrors, errledimg, lockerimg, modemimg, txmuteimg, lederror, ledinit, ledpower, ledtarget, ledtrack, ledsearch;
var errNumMsgs = new Array();
var opStatus = 'Idle';
var sysErrorDisp = 'NONE';
var errClearCount = 0;

//GX60 Front panel
var netclr, netbrate, txclr, txbrate, rx1clr, rx1brate, rx2clr, rx2brate, statusclr, statusbrate, mxppowerclr, mxppowerbrate, mxpstatusclr, mxpstatusbrate, adupowerclr, adupowerbrate, cmpowerclr, cmpowerbrate;

function init() {
    loadImages();
    setReqInterval();
    showStatus();
}

function showStatus() {

    clearErrors();
    clearTimeout(t1);
    clearTimeout(t2);

    loadSysStatus();
    writeStatusDesc();


    if (parent.serverAlive) {
        t = setTimeout('showStatus()', reqInterval);
    }
}


function loadSysStatus() {

    var statusVals = getStatus();

    if (statusVals != null) {

        spairs = statusVals.split(';');

        for (i = 0; i < spairs.length; i++) {

            var pairStr = spairs[i];
            var pair = pairStr.split('=');

            if (pair[0] == 'ml') {
                modemlock = pair[1];
            } else if (pair[0] == 'ref') {
                satref = pair[1];
            } else if (pair[0] == 'txm') {
                txmute = pair[1];
            } else if (pair[0] == 'srd') {
                srchdeplay = pair[1];
            } else if (pair[0] == 'lat') {
                shplat = pair[1];
            } else if (pair[0] == 'lon') {
                shplongt = pair[1];
            } else if (pair[0] == 'hdg') {
                shphdg = pair[1];
            } else if (pair[0] == 'gps') {
                shpgps = pair[1];
            } else if (pair[0] == 'snm') {
                satname = pair[1];
            } else if (pair[0] == 'slon') {
                satlongt = pair[1];
            } else if (pair[0] == 'ssp') {
                satsphere = pair[1];
            } else if (pair[0] == 'frq') {
                freq = pair[1];
            } else if (pair[0] == 'sk') {
                skew = pair[1];
            } else if (pair[0] == 'bd') {
                band = pair[1];
            } else if (pair[0] == 'txp') {
                txpol = pair[1];
            } else if (pair[0] == 'sptn') {
                spattern = pair[1];
            } else if (pair[0] == 'ant') {
                selant = pair[1];
            } else if (pair[0] == 'lnb') {
                lnb = pair[1];
            } else if (pair[0] == 'agc') {
                satagc = pair[1];
            } else if (pair[0] == 'athr') {
                satthrs = pair[1];
            } else if (pair[0] == 'thr') {
                thrsvalue = pair[1];
            } else if (pair[0] == 'az') {
                az = pair[1];
            } else if (pair[0] == 'el') {
                el = pair[1];
            } else if (pair[0] == 'cl') {
                cl = pair[1];
            } else if (pair[0] == 'cp') {
                cpolang = pair[1];
            } else if (pair[0] == 'lp') {
                lpolang = pair[1];
            } else if (pair[0] == 'rel') {
                relang = pair[1];
            } else if (pair[0] == 'lerr') {
                lederror = pair[1];
            } else if (pair[0] == 'lini') {
                ledinit = pair[1];
            } else if (pair[0] == 'lpwr') {
                ledpower = pair[1];
            } else if (pair[0] == 'ltar') {
                ledtarget = pair[1];
            } else if (pair[0] == 'ltr') {
                ledtrack = pair[1];
            } else if (pair[0] == 'lsr') {
                ledsearch = pair[1];
            } else if (pair[0] == 'errs') {
                errors = pair[1];
            } else if (pair[0] == 'nclr') { // below is for gx60 front panel
                netclr = pair[1];
            } else if (pair[0] == 'nbr') {
                netbrate = pair[1];
            } else if (pair[0] == 'txclr') {
                txclr = pair[1];
            } else if (pair[0] == 'txbr') {
                txbrate = pair[1];
            } else if (pair[0] == 'rx1clr') {
                rx1clr = pair[1];
            } else if (pair[0] == 'rx1br') {
                rx1brate = pair[1];
            } else if (pair[0] == 'rx2clr') {
                rx2clr = pair[1];
            } else if (pair[0] == 'rx2br') {
                rx2brate = pair[1];
            } else if (pair[0] == 'stsclr') {
                statusclr = pair[1];
            } else if (pair[0] == 'stsbr') {
                statusbrate = pair[1];
            } else if (pair[0] == 'mpwrclr') {
                mxppowerclr = pair[1];
            } else if (pair[0] == 'mpwrbr') {
                mxppowerbrate = pair[1];
            } else if (pair[0] == 'mstsclr') {
                mxpstatusclr = pair[1];
            } else if (pair[0] == 'mstsbr') {
                mxpstatusbrate = pair[1];
            } else if (pair[0] == 'adupwrclr') {
                adupowerclr = pair[1];
            } else if (pair[0] == 'adupwrbr') {
                adupowerbrate = pair[1];
            } else if (pair[0] == 'cmpwrclr') {
                cmpowerclr = pair[1];
            } else if (pair[0] == 'cmpwrbr') {
                cmpowerbrate = pair[1];
            } else if (pair[0] == 'lock') {
                iculock = pair[1];
            }
        }

        if (errors != 'NONE' && errors.length > 0) {

            errComponents = errors.split('^');

            for (i = 0; i < errComponents.length; i++) {

                if (i == 0) {
                    ledColor = errComponents[i];
                } else if (i == 1) {
                    ledStatus = errComponents[i]; // 1- solid
                } else if (i == 2) {
                    flashFreq = errComponents[i];
                } else if (i == 3) {
                    allErrors = errComponents[i];
                }
            }

            sysErrorDisp = 'ERRORS';
        } else {

            sysErrorDisp = 'NONE';
        }
    }
}

function getImageColor(leds, imgId) {

    var img = 'gry';

    if (leds != null) {

        var ledstr = leds.split(","); //type -ledstr[0],  color - ledstr[1]; state - ledstr[2].   //state: 1- eFlashing, 0 - eSolid

        if (ledstr[1] == '4') {
            img = 'gry';
        } else if (ledstr[1] == '0') {
            img = 'red';
            if (ledstr[2] == '1') {
                img = 'redpulse';
            }
        } else if (ledstr[1] == '3') {
            img = 'grn';
            if (ledstr[2] == '1') {
                img = 'grnpulse';
            }
        } else if (ledstr[1] == '1') {
            img = 'org';
            if (ledstr[2] == '1') {
                img = 'orgpulse';
            }
        } else if (ledstr[1] == '2') {
            img = 'ylw';
            if (ledstr[2] == '1') {
                img = 'ylwpulse';
            }
        }

    }

    if (imgId == 'imgpower' && img == 'gry') {
        img = 'grn';
    }

    return img;
}


function getGxFpImageColor(eclr, blinkrate) {

    var img = 'gry';

    if (eclr == '0') {
        img = 'gry';
    } else if (eclr == '1') {
        img = 'red';
        if (blinkrate != '0') {
            img = 'redpulse';
        }
    } else if (eclr == '2') {
        img = 'grn';
        if (blinkrate != '0') {
            img = 'grnpulse';
        }
    } else if (eclr == '3') {
        img = 'org';
        if (blinkrate != '0') {
            img = 'orgpulse';
        }
    } else if (eclr == '4') {
        img = 'ylw';
        if (blinkrate != '0') {
            img = 'ylwpulse';
        }
    }

    return img;
}



function getFloatHtml(oneErrNumMsg) {

    if (oneErrNumMsg[0] == "*") {
        var fHtml = "<tr><td align='left'>&nbsp;&nbsp;";
        fHtml += oneErrNumMsg;
        fHtml += "</td><td align='right'>";
        fHtml += "</td></tr>";
    } else {
        var numMsgPair = oneErrNumMsg.split(':');
        var num = numMsgPair[0].substring(6, 10);
        var imgId = 'img'.concat(num);
        var errDesc = numMsgPair[1];

        if (numMsgPair[2] != null) {
            errDesc = errDesc.concat(':').concat(numMsgPair[2]); //special treatment for errors with format like - Error 1048: 36:1 Synchro Gyro Requires Initial Heading
        }

        var fHtml = "<tr><td align='left'>&nbsp;&nbsp;";
        fHtml += errDesc;
        fHtml += "</td><td align='right'>";
        fHtml += "&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;<a href='javascript:clearError(" + num + ")' class='linkblue'>Clear</a>&nbsp;<img src='" + getBiconSrc() + "' id='" + imgId + "' name='" + imgId + "' border='0' />";
        fHtml += "</td></tr>";
    }
    return fHtml;
}


function getStatus() {

    var url = 'cgi-bin/getSysStatus';
    var urlParams = 'reqCount='.concat(reqCount);
    var statuVals;
    var xmlhttp = parent.getAjaxReqObj();

    xmlhttp.open('POST', url, false);
    xmlhttp.setRequestHeader("Content-type", "application/x-www-form-urlencoded");
    //xmlhttp.open('GET',url,false);    // GET results in failed to get fresh data in HTTPS
    try {
        xmlhttp.send(urlParams);
    } catch (e) {
        //no network connection
    }

    reqCount++;
    if (reqCount > 86400) {
        reqCount = 0; //reset reqCounter each day
    }

    if (xmlhttp.readyState == 4) {
        if (xmlhttp.status == 200) {
            statuVals = xmlhttp.responseText;
        } else {
            clearTimeout(t);
            xmlhttp.abort();
            parent.noRspsCount++;
        }
    }

    return statuVals;
}


function showHide() {
    var errLayer = document.getElementById('errmsg');
    if (errLayer.style.display == "none") {
        errLayer.style.display = "block";
        errLayer.backgroundPosition = "top";
    } else {
        errLayer.style.display = "none";
    }
}

function noShow() {
    var errLayer = document.getElementById('errmsg');
    errLayer.style.display = "none";
}

function clearErrorAll() {
    clearError(0);
    showHide();
}

function clearError(errNum) {

    var url = 'cgi-bin/clearError?errNum='.concat(errNum);
    var xmlhttp = parent.getAjaxReqObj();

    if (errNum != 0) {
        showCross(errNum);
        errClearCount++;
    }

    xmlhttp.open('GET', url, true);
    xmlhttp.send(null);

    if (xmlhttp.readyState == 4) {
        if (xmlhttp.status != 200) {
            xmlhttp.abort();
            parent.noRspsCount++;
        }
    }

    if (errClearCount >= errNumMsgs.length) {
        errClearCount = 0;
        clearErrors();
        showHide();
    }

    return;
}

function showCross(errNum) {
    var imgId = 'img'.concat(errNum);
    document.getElementById(imgId).src = getXiconSrc();
}

function clearErrors() {
    allErrors = '';
    errComponents = '';
    errors = '';
    errNumMsgs = new Array();

    var d = document.getElementById('errmsg');
    d.innerHTML = '';
}

function setReqInterval() {
    if (parent.isHttps()) {
        reqInterval = 2000;
    }
}