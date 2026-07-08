

const form = document.getElementById("expenseForm");
const title = document.getElementById("title");
const amount = document.getElementById("amount");
const category = document.getElementById("category");
const date = document.getElementById("date");
const note = document.getElementById("note");

const expenseList = document.getElementById("expenseList");
const balanceEl = document.getElementById("balance");
const expenseEl = document.getElementById("expense");
const budgetEl = document.getElementById("budget");
const progressBar = document.getElementById("progressBar");
const percent = document.getElementById("percent");
const search = document.getElementById("search");
const themeBtn = document.getElementById("themeBtn");

const MONTHLY_BUDGET = 10000;
budgetEl.textContent = "₹" + MONTHLY_BUDGET;

let expenses = JSON.parse(localStorage.getItem("expenses")) || [];
let editIndex = -1;

const pieCtx = document.getElementById("pieChart");
const barCtx = document.getElementById("barChart");

let pieChart, barChart;

function saveData() {
    localStorage.setItem("expenses", JSON.stringify(expenses));
}

function updateSummary() {
    const total = expenses.reduce((sum, e) => sum + Number(e.amount), 0);

    expenseEl.textContent = "₹" + total;
    balanceEl.textContent = "₹" + (MONTHLY_BUDGET - total);

    const progress = Math.min((total / MONTHLY_BUDGET) * 100, 100);
    progressBar.style.width = progress + "%";
    percent.textContent = progress.toFixed(0) + "%";

    drawCharts();
}

function renderExpenses(data = expenses) {
    expenseList.innerHTML = "";

    data.forEach((expense, index) => {

        const li = document.createElement("li");

        li.innerHTML = `
        <div>
            <strong>${expense.title}</strong><br>
            <small>${expense.category} • ${expense.date}</small>
        </div>

        <div>
            <span class="amount">₹${expense.amount}</span>

            <span class="actions">
                <i class="fa-solid fa-pen" onclick="editExpense(${index})"></i>
                <i class="fa-solid fa-trash" onclick="deleteExpense(${index})"></i>
            </span>
        </div>
        `;

        expenseList.appendChild(li);

    });

    updateSummary();
}

form.addEventListener("submit", function(e){

    e.preventDefault();

    const expense = {
        title: title.value,
        amount: Number(amount.value),
        category: category.value,
        date: date.value,
        note: note.value
    };

    if(editIndex === -1){
        expenses.push(expense);
    }else{
        expenses[editIndex] = expense;
        editIndex = -1;
    }

    saveData();
    renderExpenses();
    form.reset();

});

window.deleteExpense = function(index){

    if(confirm("Delete this expense?")){
        expenses.splice(index,1);
        saveData();
        renderExpenses();
    }

}

window.editExpense = function(index){

    const e = expenses[index];

    title.value = e.title;
    amount.value = e.amount;
    category.value = e.category;
    date.value = e.date;
    note.value = e.note;

    editIndex = index;

}

search.addEventListener("input",()=>{

    const value = search.value.toLowerCase();

    const filtered = expenses.filter(e=>
        e.title.toLowerCase().includes(value) ||
        e.category.toLowerCase().includes(value)
    );

    renderExpenses(filtered);

});

themeBtn.addEventListener("click",()=>{
    document.body.classList.toggle("dark");
});

function drawCharts(){

    const categoryTotals = {};

    expenses.forEach(e=>{
        categoryTotals[e.category] =
        (categoryTotals[e.category] || 0) + Number(e.amount);
    });

    const labels = Object.keys(categoryTotals);
    const values = Object.values(categoryTotals);

    if(pieChart) pieChart.destroy();
    if(barChart) barChart.destroy();

    pieChart = new Chart(pieCtx,{
        type:"pie",
        data:{
            labels:labels,
            datasets:[{
                data:values
            }]
        },
        options:{
            responsive:true
        }
    });

    barChart = new Chart(barCtx,{
        type:"bar",
        data:{
            labels:labels,
            datasets:[{
                label:"Expenses",
                data:values
            }]
        },
        options:{
            responsive:true,
            scales:{
                y:{
                    beginAtZero:true
                }
            }
        }
    });

}

renderExpenses();
