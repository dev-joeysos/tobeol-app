// 빈 일정이에요. 내 일정은 백업 파일로 불러와요.
const SEED=(()=>{const d=new Date(),p=n=>String(n).padStart(2,'0');return{title:'내 여행',days:[{date:d.getFullYear()+'-'+p(d.getMonth()+1)+'-'+p(d.getDate()),title:'첫째 날',stops:[]}],pack:[],pays:[],rate:0}})();
