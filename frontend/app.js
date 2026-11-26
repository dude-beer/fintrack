
async function loadDashboard() {

    try {

        const response = await fetch("/api/dashboard");

        if (!response.ok) {
            throw new Error("Ошибка получения данных");
        }

        const data = await response.json();

        document.getElementById("balance").textContent =
            Number(data.balance).toLocaleString("ru-RU") + " ₽";

        document.getElementById("income").textContent =
            Number(data.income).toLocaleString("ru-RU") + " ₽";

        document.getElementById("expenses").textContent =
            Number(data.expenses).toLocaleString("ru-RU") + " ₽";


        const transactionList =
            document.getElementById("transaction-list");

        transactionList.innerHTML = "";

        data.transactions.forEach(transaction => {

            const row = document.createElement("tr");

            const titleCell = document.createElement("td");
            titleCell.textContent = transaction.title;

            const categoryCell = document.createElement("td");
            categoryCell.textContent = transaction.category;

            const amountCell = document.createElement("td");

            const sign =
                transaction.type === "income" ? "+" : "-";

            amountCell.textContent =
                sign + Number(transaction.amount).toLocaleString("ru-RU") + " ₽";

            amountCell.className =
                transaction.type === "income" ? "income" : "expense";

            row.append(titleCell, categoryCell, amountCell);

            transactionList.appendChild(row);

        });

    } catch (error) {

        console.error(error);

    }

}


// Добавление финансовой операции

const form = document.getElementById("transaction-form");

form.addEventListener("submit", async function(event) {

    event.preventDefault();

    const transaction = {

        title: document.getElementById("title").value,

        category: document.getElementById("category").value,

        amount: Number(document.getElementById("amount").value),

        type: document.getElementById("type").value

    };

    const message = document.getElementById("form-message");

    try {

        const response = await fetch("/api/transactions", {

            method: "POST",

            headers: {
                "Content-Type": "application/json"
            },

            body: JSON.stringify(transaction)

        });

        if (!response.ok) {

            const error = await response.json();

            throw new Error(
                error.detail || "Не удалось добавить операцию"
            );

        }

        message.textContent = "Операция успешно добавлена!";
        message.style.color = "#4ade80";

        form.reset();

        // Обновляем Dashboard
        await loadDashboard();


    } catch (error) {

        let errorMessage = error.message;

        try {
            const errorData = JSON.parse(error.message);

            if (Array.isArray(errorData.detail)) {

                errorMessage = errorData.detail
                    .map(item => {
                        return `${item.loc.join(".")}: ${item.msg}`;
                    })
                    .join("; ");

            } else if (typeof errorData.detail === "string") {

                errorMessage = errorData.detail;

            }

        } catch {
            // Оставляем исходное сообщение
        }

        message.textContent = errorMessage;
        message.style.color = "#f87171";

    }


});


// Загружаем данные при открытии страницы

loadDashboard();
