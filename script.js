// firebase 設定 
import { initializeApp } from "https://www.gstatic.com/firebasejs/10.12.2/firebase-app.js";
import { 
    getFirestore, collection, 
    addDoc, // 新增資料
    getDocs, // 讀取資料
    deleteDoc, doc, // 刪除相關
    query, orderBy // 排序相關
} from "https://www.gstatic.com/firebasejs/10.12.2/firebase-firestore.js";

const firebaseConfig = {
    apiKey: "AIzaSyBMfW93q1hfNYfkBlFqDoGctNuLNH0s2lw",
    authDomain: "wordcard1.firebaseapp.com",
    projectId: "wordcard1",
    storageBucket: "wordcard1.firebasestorage.app",
    messagingSenderId: "560424694329",
    appId: "1:560424694329:web:40b669a3bb9bd3d415d3e8"
};

const app = initializeApp(firebaseConfig);
const db = getFirestore(app);


// 新增單字
const send_btn=document.getElementById("send_btn");
send_btn.addEventListener('click',send_word);

async function send_word(){
    const input_word = document.getElementById("input_word"); // 先抓出 input 元素
    const word= input_word.value; // 取出 input 元素的值，這是字串

    if(word === ""){
        alert("輸入不可為空");
        return;
    }

    // 新增資料 用 try/catch 防止錯誤
    try{
        await addDoc(collection(db,"words"),{
            word: word,
            createdAt: Date.now()
        });

        //alert("新增成功");
    }
    catch(e){
        console.error("新增失敗:",e);
    }

    console.log(word);
    await get_all(); // 新增後重新載入，讓新單字顯示出來
    input_word.value= ""; // 對 input 元素操作，把 input 元素的值清空
    
}


// 查看儲存單字
const get_all_btn=document.getElementById("get_all_btn");
get_all_btn.addEventListener('click',get_all);

async function get_all(){
    const show_data = document.getElementById("show_data");
    show_data.innerHTML = ""; // 清空原有的

    const querySnapshot = await getDocs(collection(db,"words"));

    querySnapshot.forEach((doc) => {
        //console.log(doc.id, doc.data());

        const card_id = doc.id; // 這是 firebase 自動產生的ID
        const data = doc.data(); // 取出資料

        const word_div = document.createElement("div");
        word_div.classList.add("word_card");
        word_div.textContent = data.word;

        word_div.dataset.id = card_id; // 加入直接點擊刪除功能(需要物件ID)
        word_div.addEventListener("click",()=>{
            delete_word(card_id);
        });
        
        show_data.appendChild(word_div);
    });
}



// 刪除單字
//const delete_btn=document.getElementById("delete_btn");
//delete_btn.addEventListener('click',delete_word);

async function delete_word(id){
    await deleteDoc(doc(db, "words", id)); // 需要該物件ID
    await get_all(); // 刪除後重新載入畫面
}

/*
async function delete_word(){
    await deleteDoc(doc(db, "words", "USp77ZcXx9JOwjwvOrxL"));
}*/

// 刪除所有單字
const delete_all_btn = document.getElementById("delete_all_btn");
delete_all_btn.addEventListener("click", delete_all_words);

async function delete_all_words() {
    const confirmDel = confirm("確定要刪除全部單字嗎？");
    if (!confirmDel) return;

    const querySnapshot = await getDocs(collection(db, "words"));

    // 逐一刪除每一筆 document
    const promises = querySnapshot.docs.map(docSnap => deleteDoc(doc(db, "words", docSnap.id)));

    await Promise.all(promises); // 等待全部刪除完成

    alert("已刪除全部單字");

    // 重新載入畫面
    await get_all();
}


// 隨機顯示四個單字
const random_four_btn=document.getElementById("random_four_btn");
random_four_btn.addEventListener('click',random_four);

async function random_four(){
    const random_area = document.getElementById("random_area");
    random_area.innerHTML = ""; // 清空原有的

    const querySnapshot = await getDocs(collection(db,"words"));

    
    // 先把所有資料存成陣列
    const wordsArray = querySnapshot.docs.map(docSnap => {
        return { id: docSnap.id, word: docSnap.data().word };
    });

    // 隨機打亂陣列
    wordsArray.sort(() => Math.random() - 0.5);

    // 取前四個
    const randomFour = wordsArray.slice(0, 4);

    // 顯示
    randomFour.forEach(item => {
        const word_div = document.createElement("div");
        word_div.classList.add("word_card");
        word_div.textContent = item.word;

        // 可以保留刪除功能
        word_div.dataset.id = item.id;
        word_div.addEventListener("click", () => {
            delete_word(item.id);
            word_div.remove(); // 點擊就從畫面刪掉
        });

        random_area.appendChild(word_div);
    });

}



