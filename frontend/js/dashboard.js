let expensesChart, incomeExpenseChart, savingsChart;

async function loadDashboardData() {
  try {
    const currentDate = new Date();
    const month = currentDate.getMonth() + 1;
    const year = currentDate.getFullYear();

    const response = await apiRequest(`/api/reports/dashboard-summary?month=${month}&year=${year}`);

    if (!response || !response.ok) {
      throw new Error('Failed to fetch dashboard data');
    }

    const data = await response.json();

    updateInfoCards(data);
    updateCharts(data);
    loadRecentExpenses();
  } catch (error) {
    console.error('Error loading dashboard data:', error);
    showError('Fehler beim Laden der Dashboard-Daten');
  }
}

function updateInfoCards(data) {
  document.getElementById('totalIncome').textContent = formatCurrency(data.income);
  document.getElementById('totalExpenses').textContent = formatCurrency(data.expenses);

  const savings = data.income - data.expenses;
  document.getElementById('totalSavings').textContent = formatCurrency(Math.max(0, savings));
}

function updateCharts(data) {
  updateExpensesChart(data.expenseCategories);
  updateIncomeExpenseChart();
  updateSavingsChart(data.savings);
}

function updateExpensesChart(expenseCategories) {
  const ctx = document.getElementById('expensesChart').getContext('2d');

  if (expensesChart) {
    expensesChart.destroy();
  }

  const labels = expenseCategories.map(cat => cat.category || 'Unbekannt');
  const amounts = expenseCategories.map(cat => cat.total);
  const colors = expenseCategories.map(cat => cat.color || '#88bdbc');

  expensesChart = new Chart(ctx, {
    type: 'doughnut',
    data: {
      labels: labels,
      datasets: [{
        data: amounts,
        backgroundColor: colors,
        borderWidth: 2,
        borderColor: '#fff'
      }]
    },
    options: {
      responsive: false,
      maintainAspectRatio: false,
      plugins: {
        legend: {
          position: 'bottom',
          labels: {
            padding: 20,
            usePointStyle: true
          }
        },
        tooltip: {
          callbacks: {
            label: function(context) {
              const value = context.parsed;
              const total = context.dataset.data.reduce((a, b) => a + b, 0);
              const percentage = ((value / total) * 100).toFixed(1);
              return `${context.label}: ${formatCurrency(value)} (${percentage}%)`;
            }
          }
        }
      }
    }
  });
}

async function updateIncomeExpenseChart() {
  try {
    const response = await apiRequest('/api/reports/monthly-comparison');
    if (!response || !response.ok) {
      throw new Error('Failed to fetch monthly comparison');
    }

    const monthlyData = await response.json();

    const ctx2 = document.getElementById('incomeExpenseChart').getContext('2d');

    if (incomeExpenseChart) {
      incomeExpenseChart.destroy();
    }

    const monthNames = ['Jan', 'Feb', 'Mär', 'Apr', 'Mai', 'Jun',
                       'Jul', 'Aug', 'Sep', 'Okt', 'Nov', 'Dez'];

    const labels = monthlyData.slice(-6).map(data => {
      const [year, month] = data.month.split('-');
      return `${monthNames[parseInt(month) - 1]} ${year}`;
    });

    const incomeData = monthlyData.slice(-6).map(data => data.income || 0);
    const expenseData = monthlyData.slice(-6).map(data => data.expense || 0);

    incomeExpenseChart = new Chart(ctx2, {
      type: 'bar',
      data: {
        labels: labels,
        datasets: [
          {
            label: 'Einnahmen',
            data: incomeData,
            backgroundColor: '#88bdbc',
            borderColor: '#7aaba9',
            borderWidth: 1
          },
          {
            label: 'Ausgaben',
            data: expenseData,
            backgroundColor: '#f76c6c',
            borderColor: '#f55a5a',
            borderWidth: 1
          }
        ]
      },
      options: {
        responsive: false,
        maintainAspectRatio: false,
        plugins: {
          legend: {
            position: 'bottom'
          },
          tooltip: {
            callbacks: {
              label: function(context) {
                return `${context.dataset.label}: ${formatCurrency(context.parsed.y)}`;
              }
            }
          }
        },
        scales: {
          y: {
            beginAtZero: true,
            ticks: {
              callback: function(value) {
                return formatCurrency(value);
              }
            }
          }
        }
      }
    });
  } catch (error) {
    console.error('Error updating income/expense chart:', error);
  }
}

function updateSavingsChart(savingsData) {
  const ctx3 = document.getElementById('savingsChart').getContext('2d');

  if (savingsChart) {
    savingsChart.destroy();
  }

  const currentAmount = savingsData.current || 0;
  const targetAmount = savingsData.target || 1000;

  savingsChart = new Chart(ctx3, {
    type: 'line',
    data: {
      labels: ['Start', 'Aktuell', 'Ziel'],
      datasets: [{
        label: 'Sparziel-Fortschritt',
        data: [0, currentAmount, targetAmount],
        borderColor: '#374785',
        backgroundColor: 'rgba(55, 71, 133, 0.1)',
        fill: true,
        tension: 0.4,
        pointBackgroundColor: ['#88bdbc', '#f76c6c', '#374785'],
        pointBorderColor: '#fff',
        pointBorderWidth: 2,
        pointRadius: 6
      }]
    },
    options: {
      responsive: false,
      maintainAspectRatio: false,
      plugins: {
        legend: {
          position: 'bottom'
        },
        tooltip: {
          callbacks: {
            label: function(context) {
              return `${context.dataset.label}: ${formatCurrency(context.parsed.y)}`;
            }
          }
        }
      },
      scales: {
        y: {
          beginAtZero: true,
          ticks: {
            callback: function(value) {
              return formatCurrency(value);
            }
          }
        }
      }
    }
  });
}

async function loadRecentExpenses() {
  try {
    const response = await apiRequest('/api/expenses?limit=5');
    if (!response || !response.ok) {
      throw new Error('Failed to fetch recent expenses');
    }

    const expenses = await response.json();
    updateExpensesTable(expenses);
  } catch (error) {
    console.error('Error loading recent expenses:', error);
    document.getElementById('expensesTableBody').innerHTML = `
      <tr>
        <td colspan="4" class="text-center text-muted">
          Fehler beim Laden der Ausgaben
        </td>
      </tr>
    `;
  }
}

function updateExpensesTable(expenses) {
  const tbody = document.getElementById('expensesTableBody');

  if (expenses.length === 0) {
    tbody.innerHTML = `
      <tr>
        <td colspan="4" class="text-center text-muted">
          Keine Ausgaben vorhanden
        </td>
      </tr>
    `;
    return;
  }

  tbody.innerHTML = expenses.map(expense => `
    <tr>
      <td>${formatDate(expense.date)}</td>
      <td>
        ${expense.category_name ?
          `<span class="badge" style="background-color: ${expense.category_color || '#88bdbc'}">${expense.category_name}</span>` :
          '<span class="text-muted">Unbekannt</span>'
        }
      </td>
      <td>${expense.description || '-'}</td>
      <td><strong>${formatCurrency(expense.amount)}</strong></td>
    </tr>
  `).join('');
}

function formatCurrency(amount) {
  return new Intl.NumberFormat('de-DE', {
    style: 'currency',
    currency: 'EUR'
  }).format(amount || 0);
}

function formatDate(dateString) {
  const date = new Date(dateString);
  return date.toLocaleDateString('de-DE');
}

function showError(message) {
  const alertContainer = document.createElement('div');
  alertContainer.className = 'alert alert-danger alert-dismissible fade show';
  alertContainer.innerHTML = `
    ${message}
    <button type="button" class="btn-close" data-bs-dismiss="alert"></button>
  `;

  const mainContent = document.querySelector('.col-md-10');
  mainContent.insertBefore(alertContainer, mainContent.firstChild);
}