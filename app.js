let tasks = JSON.parse(localStorage.getItem("tasks")) || [];


/* ===============================
   OFFLINE MODE
================================ */

window.addEventListener("offline", () => {
  document.getElementById("offline-banner").style.display = "block";
});


window.addEventListener("online", () => {
  document.getElementById("offline-banner").style.display = "none";
});



/* ===============================
   SIMPAN DATA PERMANEN
================================ */

function save(){

  localStorage.setItem(
    "tasks",
    JSON.stringify(tasks)
  );

}



/* ===============================
   TAMBAH TUGAS
================================ */

function tambahTugas(){


  let nama = document.getElementById("namaTugas").value;
  let tanggal = document.getElementById("tanggalTugas").value;
  let status = document.getElementById("statusTugas").value;


  if(nama=="" || tanggal==""){

    alert("Isi nama tugas dan tanggal terlebih dahulu");

    return;

  }



  tasks.push({

    nama:nama,
    tanggal:tanggal,
    status:status

  });



  save();

  render();

  updateCalendar();

  updateChart();

  cekDeadline();


  // export kalender hp
  downloadICS(nama,tanggal);



  // kosongkan form

  document.getElementById("namaTugas").value="";
  document.getElementById("tanggalTugas").value="";
  document.getElementById("statusTugas").value="Belum";


}



/* ===============================
   EDIT TUGAS
================================ */

function editTugas(i){


  let t = tasks[i];


  let nama = prompt(
    "Edit Nama",
    t.nama
  );


  let tanggal = prompt(
    "Edit Tanggal",
    t.tanggal
  );


  let status = prompt(
    "Selesai / Belum",
    t.status
  );



  tasks[i]={

    nama:nama,
    tanggal:tanggal,
    status:status

  };



  save();

  render();

  updateCalendar();

  updateChart();

  cekDeadline();



}



/* ===============================
   HAPUS TUGAS
================================ */

function hapusTugas(i){


  tasks.splice(i,1);


  save();

  render();

  updateCalendar();

  updateChart();

  cekDeadline();


}



/* ===============================
   TAMPIL LIST
================================ */

function render(){


let list=document.getElementById("listTugas");


list.innerHTML="";



tasks.forEach((t,i)=>{


list.innerHTML += `

<li>

<b>${t.nama}</b>

<br>

📅 ${t.tanggal}

<br>


<span class="${t.status.toLowerCase()=="selesai" ? "selesai":"belum"}">

${t.status}

</span>


<br>


<button onclick="editTugas(${i})">
Edit
</button>


<button onclick="hapusTugas(${i})">
Hapus
</button>


</li>

`;



});


}



/* ===============================
   KALENDER FULLCALENDAR
================================ */

let calendar;



function updateCalendar(){



let events = tasks.map(t=>({


title:t.nama,


start:t.tanggal,


color:
t.status.toLowerCase()=="selesai"
?
"#3b82f6"
:
"#ef4444"



}));



calendar.removeAllEvents();


calendar.addEventSource(events);



}



/* ===============================
   GRAFIK STATISTIK
================================ */


let chart;



function updateChart(){



let selesai=[0,0,0,0,0];

let belum=[0,0,0,0,0];




tasks.forEach(t=>{


let tanggal = new Date(t.tanggal);


// setiap 7 hari menjadi 1 minggu

let minggu =
Math.ceil(tanggal.getDate()/7)-1;



if(minggu < 0)
minggu=0;


if(minggu > 4)
minggu=4;




if(t.status.toLowerCase()=="selesai"){


selesai[minggu]++;


}else{


belum[minggu]++;


}



});





chart.data.datasets[0].data=selesai;


chart.data.datasets[1].data=belum;



// tinggi grafik mengikuti jumlah tugas

chart.options.scales.y.max =
Math.max(5,tasks.length);



chart.update();



}





/* ===============================
   NOTIFIKASI H-1
================================ */


if("Notification" in window){

Notification.requestPermission();

}




function cekDeadline(){


let hariIni=new Date();



tasks.forEach(t=>{


let deadline=new Date(t.tanggal);



let selisih =
Math.ceil(
(deadline-hariIni)/
(1000*60*60*24)
);



if(
selisih==1 &&
t.status.toLowerCase()!="selesai"
){


new Notification(
"Deadline Besok!",
{

body:
`${t.nama} akan deadline besok`

});


}



});



}





/* ===============================
   KALENDER HP ICS
================================ */


function downloadICS(nama,tanggal){



let tgl =
tanggal.replace(/-/g,"");



let mulai =
tgl+"T080000";


let selesai =
tgl+"T090000";




let isi =
`BEGIN:VCALENDAR
VERSION:2.0
PRODID:-//SmartTask TI//EN
BEGIN:VEVENT
UID:${Date.now()}@smarttask
DTSTART:${mulai}
DTEND:${selesai}
SUMMARY:${nama}
DESCRIPTION:Tugas Kuliah dari SmartTask TI
STATUS:CONFIRMED
END:VEVENT
END:VCALENDAR`;




let blob =
new Blob(
[isi],
{
type:"text/calendar;charset=utf-8"
}
);



let link =
document.createElement("a");



link.href =
URL.createObjectURL(blob);



link.download =
nama+".ics";



document.body.appendChild(link);



link.click();



document.body.removeChild(link);



}




/* ===============================
   START APLIKASI
================================ */


document.addEventListener(
"DOMContentLoaded",
function(){



calendar =
new FullCalendar.Calendar(
document.getElementById("calendar"),
{

initialView:
"dayGridMonth"

}

);



calendar.render();





chart =
new Chart(
document.getElementById("grafik"),
{


type:"bar",



data:{


labels:[

"Minggu 1",

"Minggu 2",

"Minggu 3",

"Minggu 4",

"Minggu 5"

],



datasets:[


{


label:"Selesai",


data:[0,0,0,0,0]


},



{


label:"Belum",


data:[0,0,0,0,0]


}



]


},





options:{


responsive:true,


maintainAspectRatio:false,



scales:{



y:{


beginAtZero:true,


ticks:{


stepSize:1,

precision:0


}



}



}



}



}

);



render();


updateCalendar();


updateChart();


cekDeadline();



}

);