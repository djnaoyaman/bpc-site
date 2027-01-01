/* MINA Official • 2026-12-28. One explicitly opted-in stream, no automatic page views. */
(() => {
  'use strict';
  const host = 'https://djnaoyaman.github.io';
  const measurement = 'G-H8FLV1B8H1';
  const container = 'GTM-5C8NB8QH';
  const site = 'road_talk', category = 'travel', group = 'comic';

  const routes=new Set(["/bpc-site/","/bpc-site/journeys/","/bpc-site/journeys/sg/","/bpc-site/journeys/sg/sg-01/","/bpc-site/journeys/sg/sg-02/","/bpc-site/journeys/sg/sg-03/","/bpc-site/journeys/sg/sg-04/","/bpc-site/journeys/sg/sg-05/","/bpc-site/journeys/sg/sg-06/","/bpc-site/journeys/sg/sg-07/","/bpc-site/journeys/sg/sg-08/","/bpc-site/journeys/sg/sg-09/","/bpc-site/journeys/sg/sg-10/","/bpc-site/journeys/sg/sg-11/","/bpc-site/journeys/sg/sg-12/","/bpc-site/journeys/th/","/bpc-site/journeys/th/th-01/","/bpc-site/journeys/th/th-02/","/bpc-site/journeys/th/th-03/","/bpc-site/journeys/th/th-04/","/bpc-site/journeys/th/th-05/","/bpc-site/journeys/th/th-06/","/bpc-site/journeys/th/th-07/","/bpc-site/journeys/th/th-08/","/bpc-site/journeys/th/th-09/","/bpc-site/journeys/th/th-10/","/bpc-site/journeys/th/th-11/","/bpc-site/journeys/th/th-12/","/bpc-site/journeys/kh/","/bpc-site/journeys/kh/kh-01/","/bpc-site/journeys/kh/kh-02/","/bpc-site/journeys/kh/kh-03/","/bpc-site/journeys/kh/kh-04/","/bpc-site/journeys/kh/kh-05/","/bpc-site/journeys/kh/kh-06/","/bpc-site/journeys/kh/kh-07/","/bpc-site/journeys/kh/kh-08/","/bpc-site/journeys/kh/kh-09/","/bpc-site/journeys/kh/kh-10/","/bpc-site/journeys/kh/kh-11/","/bpc-site/journeys/kh/kh-12/","/bpc-site/journeys/in/","/bpc-site/journeys/in/in-01/","/bpc-site/journeys/in/in-02/","/bpc-site/journeys/in/in-03/","/bpc-site/journeys/in/in-04/","/bpc-site/journeys/in/in-05/","/bpc-site/journeys/in/in-06/","/bpc-site/journeys/in/in-07/","/bpc-site/journeys/in/in-08/","/bpc-site/journeys/in/in-09/","/bpc-site/journeys/in/in-10/","/bpc-site/journeys/in/in-11/","/bpc-site/journeys/in/in-12/","/bpc-site/journeys/in/in-13/","/bpc-site/journeys/in/in-14/","/bpc-site/journeys/vn/","/bpc-site/journeys/vn/vn-01/","/bpc-site/journeys/vn/vn-02/","/bpc-site/journeys/vn/vn-03/","/bpc-site/journeys/vn/vn-04/","/bpc-site/journeys/vn/vn-05/","/bpc-site/journeys/vn/vn-06/","/bpc-site/journeys/vn/vn-07/","/bpc-site/journeys/vn/vn-08/","/bpc-site/journeys/vn/vn-09/","/bpc-site/journeys/vn/vn-10/","/bpc-site/journeys/vn/vn-11/","/bpc-site/journeys/vn/vn-12/","/bpc-site/journeys/np/","/bpc-site/journeys/np/np-01/","/bpc-site/journeys/np/np-02/","/bpc-site/journeys/np/np-03/","/bpc-site/journeys/np/np-04/","/bpc-site/journeys/np/np-05/","/bpc-site/journeys/np/np-06/","/bpc-site/journeys/np/np-07/","/bpc-site/journeys/np/np-08/","/bpc-site/journeys/np/np-09/","/bpc-site/journeys/np/np-10/","/bpc-site/journeys/np/np-11/","/bpc-site/journeys/np/np-12/","/bpc-site/journeys/tr/","/bpc-site/journeys/tr/tr-01/","/bpc-site/journeys/tr/tr-02/","/bpc-site/journeys/tr/tr-03/","/bpc-site/journeys/tr/tr-04/","/bpc-site/journeys/tr/tr-05/","/bpc-site/journeys/tr/tr-06/","/bpc-site/journeys/tr/tr-07/","/bpc-site/journeys/tr/tr-08/","/bpc-site/journeys/tr/tr-09/","/bpc-site/journeys/tr/tr-10/","/bpc-site/journeys/tr/tr-11/","/bpc-site/journeys/tr/tr-12/","/bpc-site/journeys/ma/","/bpc-site/journeys/ma/ma-01/","/bpc-site/journeys/ma/ma-02/","/bpc-site/journeys/ma/ma-03/","/bpc-site/journeys/ma/ma-04/","/bpc-site/journeys/ma/ma-05/","/bpc-site/journeys/ma/ma-06/","/bpc-site/journeys/ma/ma-07/","/bpc-site/journeys/ma/ma-08/","/bpc-site/journeys/ma/ma-09/","/bpc-site/journeys/ma/ma-10/","/bpc-site/journeys/ma/ma-11/","/bpc-site/journeys/ma/ma-12/","/bpc-site/journeys/eg/","/bpc-site/journeys/eg/eg-01/","/bpc-site/journeys/eg/eg-02/","/bpc-site/journeys/eg/eg-03/","/bpc-site/journeys/eg/eg-04/","/bpc-site/journeys/eg/eg-05/","/bpc-site/journeys/eg/eg-06/","/bpc-site/journeys/eg/eg-07/","/bpc-site/journeys/eg/eg-08/","/bpc-site/journeys/eg/eg-09/","/bpc-site/journeys/eg/eg-10/","/bpc-site/journeys/eg/eg-11/","/bpc-site/journeys/eg/eg-12/","/bpc-site/journeys/mx/","/bpc-site/journeys/mx/mx-01/","/bpc-site/journeys/mx/mx-02/","/bpc-site/journeys/mx/mx-03/","/bpc-site/journeys/mx/mx-04/","/bpc-site/journeys/mx/mx-05/","/bpc-site/journeys/mx/mx-06/","/bpc-site/journeys/mx/mx-07/","/bpc-site/journeys/mx/mx-08/","/bpc-site/journeys/mx/mx-09/","/bpc-site/journeys/mx/mx-10/","/bpc-site/journeys/mx/mx-11/","/bpc-site/journeys/mx/mx-12/","/bpc-site/journeys/pe/","/bpc-site/journeys/pe/pe-01/","/bpc-site/journeys/pe/pe-02/","/bpc-site/journeys/pe/pe-03/","/bpc-site/journeys/pe/pe-04/","/bpc-site/journeys/pe/pe-05/","/bpc-site/journeys/pe/pe-06/","/bpc-site/journeys/pe/pe-07/","/bpc-site/journeys/pe/pe-08/","/bpc-site/journeys/pe/pe-09/","/bpc-site/journeys/pe/pe-10/","/bpc-site/journeys/pe/pe-11/","/bpc-site/journeys/pe/pe-12/","/bpc-site/journeys/bo/","/bpc-site/journeys/bo/bo-01/","/bpc-site/journeys/bo/bo-02/","/bpc-site/journeys/bo/bo-03/","/bpc-site/journeys/bo/bo-04/","/bpc-site/journeys/bo/bo-05/","/bpc-site/journeys/bo/bo-06/","/bpc-site/journeys/bo/bo-07/","/bpc-site/journeys/bo/bo-08/","/bpc-site/journeys/bo/bo-09/","/bpc-site/journeys/bo/bo-10/","/bpc-site/journeys/bo/bo-11/","/bpc-site/journeys/bo/bo-12/","/bpc-site/journeys/we/","/bpc-site/journeys/we/we-01/","/bpc-site/journeys/we/we-02/","/bpc-site/journeys/we/we-03/","/bpc-site/journeys/we/we-04/","/bpc-site/journeys/we/we-05/","/bpc-site/journeys/we/we-06/","/bpc-site/journeys/we/we-07/","/bpc-site/journeys/we/we-08/","/bpc-site/journeys/we/we-09/","/bpc-site/journeys/we/we-10/","/bpc-site/journeys/we/we-11/","/bpc-site/journeys/we/we-12/","/bpc-site/journeys/ee/","/bpc-site/journeys/ee/ee-01/","/bpc-site/journeys/ee/ee-02/","/bpc-site/journeys/ee/ee-03/","/bpc-site/journeys/ee/ee-04/","/bpc-site/journeys/ee/ee-05/","/bpc-site/journeys/ee/ee-06/","/bpc-site/journeys/ee/ee-07/","/bpc-site/journeys/ee/ee-08/","/bpc-site/journeys/ee/ee-09/","/bpc-site/journeys/ee/ee-10/","/bpc-site/journeys/ee/ee-11/","/bpc-site/journeys/ee/ee-12/","/bpc-site/journeys/us/","/bpc-site/journeys/us/us-01/","/bpc-site/journeys/us/us-02/","/bpc-site/journeys/us/us-03/","/bpc-site/journeys/us/us-04/","/bpc-site/journeys/us/us-05/","/bpc-site/journeys/us/us-06/","/bpc-site/journeys/us/us-07/","/bpc-site/journeys/us/us-08/","/bpc-site/journeys/us/us-09/","/bpc-site/journeys/us/us-10/","/bpc-site/journeys/us/us-11/","/bpc-site/journeys/us/us-12/","/bpc-site/journeys/sn/","/bpc-site/journeys/sn/sn-01/","/bpc-site/journeys/sn/sn-02/","/bpc-site/journeys/sn/sn-03/","/bpc-site/journeys/sn/sn-04/","/bpc-site/journeys/sn/sn-05/","/bpc-site/journeys/sn/sn-06/","/bpc-site/journeys/sn/sn-07/","/bpc-site/journeys/sn/sn-08/","/bpc-site/journeys/sn/sn-09/","/bpc-site/journeys/sn/sn-10/","/bpc-site/journeys/sn/sn-11/","/bpc-site/journeys/sn/sn-12/","/bpc-site/journeys/ke/","/bpc-site/journeys/ke/ke-01/","/bpc-site/journeys/ke/ke-02/","/bpc-site/journeys/ke/ke-03/","/bpc-site/journeys/ke/ke-04/","/bpc-site/journeys/ke/ke-05/","/bpc-site/journeys/ke/ke-06/","/bpc-site/journeys/ke/ke-07/","/bpc-site/journeys/ke/ke-08/","/bpc-site/journeys/ke/ke-09/","/bpc-site/journeys/ke/ke-10/","/bpc-site/journeys/ke/ke-11/","/bpc-site/journeys/ke/ke-12/","/bpc-site/journeys/zf/","/bpc-site/journeys/zf/zf-01/","/bpc-site/journeys/zf/zf-02/","/bpc-site/journeys/zf/zf-03/","/bpc-site/journeys/zf/zf-04/","/bpc-site/journeys/zf/zf-05/","/bpc-site/journeys/zf/zf-06/","/bpc-site/journeys/zf/zf-07/","/bpc-site/journeys/zf/zf-08/","/bpc-site/journeys/zf/zf-09/","/bpc-site/journeys/zf/zf-10/","/bpc-site/journeys/zf/zf-11/","/bpc-site/journeys/zf/zf-12/","/bpc-site/journeys/za/","/bpc-site/journeys/za/za-01/","/bpc-site/journeys/za/za-02/","/bpc-site/journeys/za/za-03/","/bpc-site/journeys/za/za-04/","/bpc-site/journeys/za/za-05/","/bpc-site/journeys/za/za-06/","/bpc-site/journeys/za/za-07/","/bpc-site/journeys/za/za-08/","/bpc-site/journeys/za/za-09/","/bpc-site/journeys/za/za-10/","/bpc-site/journeys/za/za-11/","/bpc-site/journeys/za/za-12/","/bpc-site/journeys/mg/","/bpc-site/journeys/mg/mg-01/","/bpc-site/journeys/mg/mg-02/","/bpc-site/journeys/mg/mg-03/","/bpc-site/journeys/mg/mg-04/","/bpc-site/journeys/mg/mg-05/","/bpc-site/journeys/mg/mg-06/","/bpc-site/journeys/mg/mg-07/","/bpc-site/journeys/mg/mg-08/","/bpc-site/journeys/mg/mg-09/","/bpc-site/journeys/mg/mg-10/","/bpc-site/journeys/mg/mg-11/","/bpc-site/journeys/mg/mg-12/","/bpc-site/journeys/br/","/bpc-site/journeys/br/br-01/","/bpc-site/journeys/br/br-02/","/bpc-site/journeys/br/br-03/","/bpc-site/journeys/br/br-04/","/bpc-site/journeys/br/br-05/","/bpc-site/journeys/br/br-06/","/bpc-site/journeys/br/br-07/","/bpc-site/journeys/br/br-08/","/bpc-site/journeys/br/br-09/","/bpc-site/journeys/br/br-10/","/bpc-site/journeys/br/br-11/","/bpc-site/journeys/br/br-12/","/bpc-site/journeys/ar/","/bpc-site/journeys/ar/ar-01/","/bpc-site/journeys/ar/ar-02/","/bpc-site/journeys/ar/ar-03/","/bpc-site/journeys/ar/ar-04/","/bpc-site/journeys/ar/ar-05/","/bpc-site/journeys/ar/ar-06/","/bpc-site/journeys/ar/ar-07/","/bpc-site/journeys/ar/ar-08/","/bpc-site/journeys/ar/ar-09/","/bpc-site/journeys/ar/ar-10/","/bpc-site/journeys/ar/ar-11/","/bpc-site/journeys/ar/ar-12/","/bpc-site/journeys/cl/","/bpc-site/journeys/cl/cl-01/","/bpc-site/journeys/cl/cl-02/","/bpc-site/journeys/cl/cl-03/","/bpc-site/journeys/cl/cl-04/","/bpc-site/journeys/cl/cl-05/","/bpc-site/journeys/cl/cl-06/","/bpc-site/journeys/cl/cl-07/","/bpc-site/journeys/cl/cl-08/","/bpc-site/journeys/cl/cl-09/","/bpc-site/journeys/cl/cl-10/","/bpc-site/journeys/cl/cl-11/","/bpc-site/journeys/cl/cl-12/","/bpc-site/journeys/nz/","/bpc-site/journeys/nz/nz-01/","/bpc-site/journeys/nz/nz-02/","/bpc-site/journeys/nz/nz-03/","/bpc-site/journeys/nz/nz-04/","/bpc-site/journeys/nz/nz-05/","/bpc-site/journeys/nz/nz-06/","/bpc-site/journeys/nz/nz-07/","/bpc-site/journeys/nz/nz-08/","/bpc-site/journeys/nz/nz-09/","/bpc-site/journeys/nz/nz-10/","/bpc-site/journeys/nz/nz-11/","/bpc-site/journeys/nz/nz-12/","/bpc-site/journeys/au/","/bpc-site/journeys/au/au-01/","/bpc-site/journeys/au/au-02/","/bpc-site/journeys/au/au-03/","/bpc-site/journeys/au/au-04/","/bpc-site/journeys/au/au-05/","/bpc-site/journeys/au/au-06/","/bpc-site/journeys/au/au-07/","/bpc-site/journeys/au/au-08/","/bpc-site/journeys/tw/","/bpc-site/journeys/tw/tw-01/","/bpc-site/journeys/tw/tw-02/","/bpc-site/journeys/tw/tw-03/","/bpc-site/journeys/tw/tw-04/","/bpc-site/journeys/tw/tw-05/","/bpc-site/journeys/tw/tw-06/","/bpc-site/journeys/tw/tw-07/","/bpc-site/journeys/tw/tw-08/","/bpc-site/journeys/uz/","/bpc-site/journeys/uz/uz-01/","/bpc-site/journeys/uz/uz-02/","/bpc-site/journeys/uz/uz-03/","/bpc-site/journeys/uz/uz-04/","/bpc-site/journeys/uz/uz-05/","/bpc-site/journeys/uz/uz-06/","/bpc-site/journeys/uz/uz-07/","/bpc-site/journeys/uz/uz-08/","/bpc-site/journeys/neva/","/bpc-site/journeys/neva/neva-01/","/bpc-site/journeys/neva/neva-02/","/bpc-site/journeys/neva/neva-03/","/bpc-site/journeys/neva/neva-04/","/bpc-site/journeys/neva/neva-05/","/bpc-site/journeys/neva/neva-06/","/bpc-site/journeys/neva/neva-07/","/bpc-site/journeys/neva/neva-08/","/bpc-site/journeys/oman/","/bpc-site/journeys/oman/oman-01/","/bpc-site/journeys/oman/oman-02/","/bpc-site/journeys/oman/oman-03/","/bpc-site/journeys/oman/oman-04/","/bpc-site/journeys/oman/oman-05/","/bpc-site/journeys/oman/oman-06/","/bpc-site/journeys/oman/oman-07/","/bpc-site/journeys/oman/oman-08/","/bpc-site/journeys/fr/","/bpc-site/journeys/fr/fr-01/","/bpc-site/journeys/es/","/bpc-site/journeys/es/es-01/","/bpc-site/journeys/okinawa/","/bpc-site/journeys/okinawa/okinawa-01/","/bpc-site/journeys/okinawa/okinawa-02/","/bpc-site/journeys/okinawa/okinawa-03/","/bpc-site/journeys/okinawa/okinawa-04/","/bpc-site/journeys/okinawa/okinawa-05/","/bpc-site/journeys/okinawa/okinawa-06/","/bpc-site/journeys/okinawa/okinawa-07/","/bpc-site/journeys/okinawa/okinawa-08/","/bpc-site/journeys/okinawa/okinawa-09/","/bpc-site/journeys/okinawa/okinawa-10/","/bpc-site/journeys/okinawa/okinawa-11/","/bpc-site/journeys/okinawa/okinawa-12/","/bpc-site/journeys/siberia/","/bpc-site/journeys/siberia/siberia-01/","/bpc-site/journeys/siberia/siberia-02/","/bpc-site/journeys/siberia/siberia-03/","/bpc-site/journeys/siberia/siberia-04/","/bpc-site/journeys/siberia/siberia-05/","/bpc-site/journeys/siberia/siberia-06/","/bpc-site/journeys/siberia/siberia-07/","/bpc-site/journeys/siberia/siberia-08/","/bpc-site/journeys/siberia/siberia-09/","/bpc-site/journeys/siberia/siberia-10/","/bpc-site/journeys/siberia/siberia-11/","/bpc-site/journeys/siberia/siberia-12/","/bpc-site/journeys/paris-arc-2013/","/bpc-site/journeys/paris-arc-2013/paris-arc-2013-01/","/bpc-site/journeys/paris-arc-2013/paris-arc-2013-02/","/bpc-site/journeys/paris-arc-2013/paris-arc-2013-03/","/bpc-site/journeys/paris-arc-2013/paris-arc-2013-04/","/bpc-site/journeys/paris-arc-2013/paris-arc-2013-05/","/bpc-site/journeys/paris-arc-2013/paris-arc-2013-06/","/bpc-site/journeys/paris-arc-2013/paris-arc-2013-07/","/bpc-site/journeys/paris-arc-2013/paris-arc-2013-08/","/bpc-site/journeys/paris-arc-2013/paris-arc-2013-09/","/bpc-site/journeys/paris-arc-2013/paris-arc-2013-10/","/bpc-site/journeys/paris-arc-2013/paris-arc-2013-11/","/bpc-site/journeys/paris-arc-2013/paris-arc-2013-12/","/bpc-site/journeys/peru-goodbye-2002/","/bpc-site/journeys/peru-goodbye-2002/peru-goodbye-2002-01/","/bpc-site/journeys/peru-goodbye-2002/peru-goodbye-2002-02/","/bpc-site/journeys/peru-goodbye-2002/peru-goodbye-2002-03/","/bpc-site/journeys/peru-goodbye-2002/peru-goodbye-2002-04/","/bpc-site/journeys/peru-goodbye-2002/peru-goodbye-2002-05/","/bpc-site/journeys/peru-goodbye-2002/peru-goodbye-2002-06/","/bpc-site/journeys/peru-goodbye-2002/peru-goodbye-2002-07/","/bpc-site/journeys/peru-goodbye-2002/peru-goodbye-2002-08/","/bpc-site/journeys/budapest-kiraly-2003/","/bpc-site/journeys/budapest-kiraly-2003/budapest-kiraly-2003-01/","/bpc-site/journeys/budapest-kiraly-2003/budapest-kiraly-2003-02/","/bpc-site/journeys/budapest-kiraly-2003/budapest-kiraly-2003-03/","/bpc-site/journeys/budapest-kiraly-2003/budapest-kiraly-2003-04/","/bpc-site/journeys/budapest-kiraly-2003/budapest-kiraly-2003-05/","/bpc-site/journeys/budapest-kiraly-2003/budapest-kiraly-2003-06/","/bpc-site/journeys/budapest-kiraly-2003/budapest-kiraly-2003-07/","/bpc-site/journeys/budapest-kiraly-2003/budapest-kiraly-2003-08/","/bpc-site/journeys/adachi-one-plate/","/bpc-site/journeys/adachi-one-plate/adachi-one-plate-01/","/bpc-site/journeys/vermeer-light/","/bpc-site/journeys/vermeer-light/vermeer-01/","/bpc-site/journeys/vermeer-light/vermeer-02/","/bpc-site/journeys/vermeer-light/vermeer-03/","/bpc-site/journeys/vermeer-light/vermeer-04/","/bpc-site/journeys/vermeer-light/vermeer-05/","/bpc-site/journeys/vermeer-light/vermeer-06/","/bpc-site/journeys/vermeer-light/vermeer-07/","/bpc-site/journeys/vermeer-light/vermeer-08/","/bpc-site/journeys/vermeer-light/vermeer-09/","/bpc-site/journeys/vermeer-light/vermeer-10/","/bpc-site/journeys/vermeer-light/vermeer-11/","/bpc-site/journeys/vermeer-light/vermeer-12/","/bpc-site/journeys/vermeer-light/vermeer-13/","/bpc-site/journeys/vermeer-light/vermeer-14/","/bpc-site/journeys/vermeer-light/vermeer-15/","/bpc-site/journeys/vermeer-light/vermeer-16/","/bpc-site/journeys/vermeer-light/vermeer-17/","/bpc-site/journeys/vermeer-light/vermeer-18/","/bpc-site/journeys/vermeer-light/vermeer-19/","/bpc-site/journeys/vermeer-light/vermeer-20/","/bpc-site/journeys/vermeer-light/vermeer-21/","/bpc-site/journeys/vermeer-light/vermeer-22/","/bpc-site/journeys/vermeer-light/vermeer-23/","/bpc-site/journeys/vermeer-light/vermeer-24/","/bpc-site/journeys/vermeer-light/vermeer-25/","/bpc-site/journeys/vermeer-light/vermeer-26/","/bpc-site/journeys/vermeer-light/vermeer-27/","/bpc-site/journeys/vermeer-light/vermeer-28/","/bpc-site/journeys/vermeer-light/vermeer-29/","/bpc-site/journeys/vermeer-light/vermeer-30/","/bpc-site/journeys/vermeer-light/vermeer-31/","/bpc-site/journeys/vermeer-light/vermeer-32/","/bpc-site/journeys/vermeer-light/vermeer-33/","/bpc-site/journeys/vermeer-light/vermeer-34/","/bpc-site/journeys/vermeer-light/vermeer-35/","/bpc-site/journeys/vermeer-light/vermeer-36/","/bpc-site/journeys/vermeer-light/vermeer-37/","/bpc-site/journeys/vermeer-light/vermeer-38/","/bpc-site/journeys/vermeer-light/vermeer-39/","/bpc-site/journeys/vermeer-light/vermeer-40/","/bpc-site/journeys/vermeer-light/vermeer-41/","/bpc-site/journeys/vermeer-light/vermeer-42/","/bpc-site/journeys/vermeer-light/vermeer-43/","/bpc-site/journeys/vermeer-light/vermeer-44/","/bpc-site/journeys/vermeer-light/vermeer-45/","/bpc-site/journeys/vermeer-light/vermeer-46/","/bpc-site/journeys/vermeer-light/vermeer-47/","/bpc-site/journeys/vermeer-light/vermeer-48/","/bpc-site/journeys/vermeer-light/vermeer-49/","/bpc-site/journeys/vermeer-light/vermeer-50/","/bpc-site/journeys/vermeer-light/vermeer-51/","/bpc-site/journeys/vermeer-light/vermeer-52/","/bpc-site/journeys/vermeer-light/vermeer-53/","/bpc-site/journeys/vermeer-light/vermeer-54/","/bpc-site/journeys/vermeer-light/vermeer-55/","/bpc-site/journeys/vermeer-light/vermeer-56/","/bpc-site/journeys/vermeer-light/vermeer-57/","/bpc-site/journeys/vermeer-light/vermeer-58/","/bpc-site/notes/batman-mask/","/bpc-site/journeys/vermeer-light/gallery/","/bpc-site/journeys/vermeer-shadow/","/bpc-site/journeys/vermeer-shadow/vermeer-shadow-01/","/bpc-site/journeys/vermeer-shadow/vermeer-shadow-02/","/bpc-site/journeys/vermeer-shadow/vermeer-shadow-03/","/bpc-site/journeys/vermeer-shadow/vermeer-shadow-04/","/bpc-site/journeys/vermeer-shadow/vermeer-shadow-05/","/bpc-site/journeys/vermeer-shadow/vermeer-shadow-06/","/bpc-site/journeys/vermeer-shadow/vermeer-shadow-07/","/bpc-site/journeys/vermeer-shadow/vermeer-shadow-08/","/bpc-site/journeys/vermeer-shadow/vermeer-shadow-09/","/bpc-site/journeys/vermeer-shadow/vermeer-shadow-10/","/bpc-site/journeys/vermeer-shadow/vermeer-shadow-11/","/bpc-site/journeys/vermeer-shadow/vermeer-shadow-12/","/bpc-site/journeys/vermeer-shadow/vermeer-shadow-13/","/bpc-site/journeys/vermeer-shadow/vermeer-shadow-14/","/bpc-site/journeys/vermeer-shadow/vermeer-shadow-15/","/bpc-site/journeys/vermeer-shadow/vermeer-shadow-16/","/bpc-site/journeys/vermeer-shadow/vermeer-shadow-17/","/bpc-site/journeys/vermeer-shadow/vermeer-shadow-18/","/bpc-site/journeys/vermeer-shadow/vermeer-shadow-19/","/bpc-site/journeys/vermeer-shadow/vermeer-shadow-20/","/bpc-site/journeys/vermeer-shadow/vermeer-shadow-21/","/bpc-site/journeys/vermeer-shadow/vermeer-shadow-22/","/bpc-site/journeys/vermeer-shadow/vermeer-shadow-23/","/bpc-site/journeys/vermeer-shadow/vermeer-shadow-24/","/bpc-site/journeys/between-us/","/bpc-site/journeys/between-us/between-us-01/","/bpc-site/journeys/between-us/between-us-02/","/bpc-site/journeys/between-us/between-us-03/","/bpc-site/journeys/between-us/between-us-04/","/bpc-site/journeys/between-us/between-us-05/","/bpc-site/journeys/between-us/between-us-06/","/bpc-site/journeys/between-us/between-us-07/","/bpc-site/journeys/between-us/between-us-08/","/bpc-site/journeys/between-us/between-us-09/","/bpc-site/journeys/between-us/between-us-10/","/bpc-site/journeys/between-us/between-us-11/","/bpc-site/journeys/between-us/between-us-12/","/bpc-site/notes/ishinomaki/"]);
  const normalize=()=>location.pathname.replace(/\/index\.html$/,'/');
  const canonical=document.querySelector('link[rel="canonical"]')?.getAttribute('href');
  if (document.currentScript?.getAttribute("data-mina-page")!==normalize() || location.origin!==host || !routes.has(normalize()) || canonical!==host+normalize() ||
      window.top!==window.self || window.__minaOfficial || document.querySelector('meta[name="robots"][content*="noindex" i]')) return;
  const panel = document.querySelector('[data-mina-consent]');
  if (!panel || window.gtag || window.google_tag_manager ||
      document.querySelector('script[src*="googletagmanager.com/"]')) return;
  window.__minaOfficial = true;
  const consent = 'mina:consent:' + site + ':v1';
  const disable = 'ga-disable-' + measurement;
  const internal = ['mina:production','mina:opt-out','mina_internal','mina_analytics_disabled',
                    'mina.kpp.internal','kpp_internal','mina.kikizake.internal','buncho.analytics.qa'];

  const lockedKey='mina:road_talk:exclude';
  let locked=false,last='',page;
  function observe(){
    try {
      if(sessionStorage.getItem(lockedKey)==='1') locked=true;
      const items=[new URLSearchParams(location.search),new URLSearchParams(location.hash.includes('?')?location.hash.slice(location.hash.indexOf('?')+1):location.hash.slice(1))];
      for(const q of items) for(const [key,value] of q){
        if (/^(?:(?:qa|debug|preview|test|analytics|release|mina_preview|mina_internal|mina_no_track)(?:$|[_-])|gtm_)/i.test(key) || (/^via$/i.test(key)&&/^test$/i.test(value)))locked=true;
        if (/^(mina_internal|mina_no_track)$/i.test(key)&&value==='1') localStorage.setItem('mina:production','1');
      }
      if(/^#(?:preview|debug|qa|test|gtm_)/i.test(location.hash)) locked=true;
      if(locked)sessionStorage.setItem(lockedKey,'1');
    } catch { locked=true; }
  }
  function route(){
    observe();
    const p=normalize();
    if(locked || location.origin!==host || !routes.has(p) || location.hash.startsWith('#/') ||
       /(?:^|[?&#])(?:q|search|query|keyword)=/i.test(location.hash) ||
       [...new URLSearchParams(location.search).keys()].some(k=>/^(q|query|search|keyword)$/i.test(k)))return '';
    return p;
  }
  function fields(p){
    const id=p.slice('/bpc-site/'.length,-1).replace(/\//g,'_')||'index';
    return {site_id:site,site_category:category,content_group:group,content_id:id,page_location:host+p,page_title:'Road Talk | '+id,page_referrer:''};
  }
  let started = false, stopped = false, failed = false;
  const on = value => value === '1' || value === 'true';
  function choice() {
    try {
      const query = new URLSearchParams(location.search);
      if (['q','search','query','keyword'].some(k=>query.has(k))) return 'blocked';
      if (query.get('mina_no_track') === '1' || query.get('mina_internal') === '1') {
        localStorage.setItem('mina:production','1');
        return 'blocked';
      }
      if (location.origin !== host || !route() || navigator.webdriver || /CodexBrowser|HeadlessChrome/i.test(navigator.userAgent || '') ||
          navigator.globalPrivacyControl || navigator.doNotTrack === '1' || window.doNotTrack === '1' ||
          window.minaOptOut || window.__MINA_INTERNAL__  ||
          (window[disable] && !stopped) ||
          Object.keys(window).some(k => k.startsWith('ga-disable-') && k !== disable && window[k]) ||
          internal.some(k => on(localStorage.getItem(k)) || on(sessionStorage.getItem(k))) ||
          localStorage.getItem('analytics_consent') === 'denied' ||
          /(?:^|;\s*)(?:(?:mina_internal|mina_analytics_disabled|kpp_internal|mina:production|mina:opt-out)=(?:1|true)|analytics_consent=denied)(?:;|$)/.test(document.cookie) ||
          [...query.keys()].some(k => /^(?:(?:qa|debug|preview|test|analytics|release|mina_preview|mina_internal|mina_no_track)(?:$|[_-])|gtm_)/i.test(k)) ||
          query.get('via') === 'test' || /^#(?:preview|debug|qa|test|gtm_)/i.test(location.hash)) return 'blocked';
      return localStorage.getItem(consent) === 'granted' ? 'granted' : 'denied';
    } catch { return 'blocked'; }
  }
  function stop() {
    if (started) {
      window[disable] = true;
      stopped = true;
    }
  }
  function tag() { window.dataLayer.push(arguments); }
  function publish(name, fields) {
    if (stopped || failed || document.prerendering || choice() !== 'granted') {
      if (started && choice() !== 'granted') stop();
      return false;
    }
    tag('event', name, {...page, ...fields, send_to:measurement});
    return true;
  }
  function start() {
    if (started || stopped || failed || document.prerendering || choice() !== 'granted') return;
    started = true;
    window.dataLayer = window.dataLayer || [];
    tag('consent','default',{analytics_storage:'granted', ad_storage:'denied',
      ad_user_data:'denied', ad_personalization:'denied', personalization_storage:'denied'});
    tag('set',{...page, send_page_view:false, allow_google_signals:false,
      allow_ad_personalization_signals:false, ads_data_redaction:true, url_passthrough:false});
    window.dataLayer.push({'gtm.start':Date.now(),event:'gtm.js'});
    const tagScript = document.createElement('script');
    tagScript.async = true;
    tagScript.referrerPolicy = 'no-referrer';
    tagScript.src = 'https://www.googletagmanager.com/gtm.js?id=' + container;
    tagScript.onerror = () => { failed = true; stop(); refresh(); };
    document.head.appendChild(tagScript);

  }
  function button(label) {
    const b = document.createElement('button');
    b.type = 'button';
    b.className = 'mina-choice';
    b.textContent = label;
    return b;
  }
  const toggle = button('アクセス解析の設定');
  const details = document.createElement('span');
  details.className = 'mina-details';
  details.hidden = true;
  details.id = 'mina-analytics-details';
  toggle.setAttribute('aria-controls',details.id);
  toggle.setAttribute('aria-expanded','false');
  const yes = button('許可する'), no = button('許可しない');
  details.append(' Road Talkの閲覧を、サイト改善のためGoogle アナリティクスで集計します。検索語は記録しません。許可するとCookieを使います。広告には利用しません。いつでも変更できます。 ',yes,' ',no);
  panel.append(toggle,details);
  function refresh() {
    const p=route();
    const state=choice();
    if (!p) last='';
    if (state !== 'granted') {
      if (locked || p || state==='denied') stop();
    } else try {
      page=fields(p);
      start();
      if (started && last!==p && publish('page_view',{}))last=p;
    } catch { failed=true; stop(); }
    yes.disabled = state === 'blocked';
    toggle.setAttribute('aria-pressed',String(state === 'granted' && !failed && !stopped));
    toggle.textContent = 'アクセス解析の設定　' + (failed ? '読込失敗' : state !== 'granted' ? 'オフ' :
      stopped ? '次の表示からオン' : 'オン');
  }
  toggle.addEventListener('click', () => {
    details.hidden = !details.hidden;
    toggle.setAttribute('aria-expanded',String(!details.hidden));
    refresh();
  });
  function choose(value) {
    if(value==="denied")stop();
    try {
      if (value === 'denied' || choice() !== 'blocked') localStorage.setItem(consent,value);
    } catch { stop(); }
    details.hidden = true;
    toggle.setAttribute('aria-expanded','false');
    refresh();
    toggle.focus();
  }
  yes.addEventListener('click', () => choose('granted'));
  no.addEventListener('click', () => choose('denied'));
  window.addEventListener('road:before-url',observe);
  window.addEventListener('road:after-url',refresh);
  ['pageshow','storage','popstate','hashchange'].forEach(e => window.addEventListener(e,refresh));
  ['visibilitychange','prerenderingchange'].forEach(e => document.addEventListener(e,refresh));
  refresh();
})();
