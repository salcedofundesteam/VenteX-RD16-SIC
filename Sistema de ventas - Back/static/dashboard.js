let currentTheme = 'light';
let charts = {};

async function fetchData(endpoint) {
    const response = await fetch(endpoint);
    return await response.json();
}

async function initCharts() {
    try {
        const productosData = await fetchData('/productos');
        const estadisticasProductos = await fetchData('/estadisticas/productos');
        const estadisticasVentas = await fetchData('/estadisticas/ventas');
        const ventasMensuales = await fetchData('/estadisticas/ventas/mensual');
        
        updateStatCards(estadisticasProductos, estadisticasVentas);
        
        createCategoriaChart(estadisticasProductos);
        createTopProductosChart(estadisticasVentas);
        createVentasMensualesChart(ventasMensuales);
        createInventarioChart(productosData);
        
        setupThemeToggle();
        
    } catch (error) {
        console.error('Error al cargar los datos:', error);
    }
}

function updateStatCards(productosStats, ventasStats) {
    document.querySelector('#totalProductos .stat-value').textContent = productosStats.total_productos;
    document.querySelector('#valorInventario .stat-value').textContent = `$${productosStats.valor_inventario.toLocaleString()}`;
    document.querySelector('#totalVentas .stat-value').textContent = ventasStats.total_ventas;
    document.querySelector('#ingresosTotales .stat-value').textContent = `$${ventasStats.ingresos_totales.toLocaleString()}`;
}

function createCategoriaChart(data) {
    const categorias = data.productos_por_categoria;
    const chartData = Object.entries(categorias).map(([name, value]) => {
        return { name, value };
    });
    
    const chartDom = document.getElementById('categoriaChart');
    const myChart = echarts.init(chartDom, currentTheme);
    
    const option = {
        tooltip: {
            trigger: 'item',
            formatter: '{a} <br/>{b}: {c} ({d}%)'
        },
        legend: {
            orient: 'vertical',
            right: 10,
            top: 'center',
            data: Object.keys(categorias)
        },
        series: [
            {
                name: 'Categorías',
                type: 'pie',
                radius: ['40%', '70%'],
                avoidLabelOverlap: false,
                itemStyle: {
                    borderRadius: 10,
                    borderColor: '#fff',
                    borderWidth: 2
                },
                label: {
                    show: false,
                    position: 'center'
                },
                emphasis: {
                    label: {
                        show: true,
                        fontSize: '18',
                        fontWeight: 'bold'
                    }
                },
                labelLine: {
                    show: false
                },
                data: chartData
            }
        ]
    };
    
    myChart.setOption(option);
    charts.categoriaChart = myChart;
}

function createTopProductosChart(data) {
    const topProductos = data.top_productos_vendidos;
    const nombres = topProductos.map(p => p.nombre);
    const unidades = topProductos.map(p => p.unidades_vendidas);
    
    const chartDom = document.getElementById('topProductosChart');
    const myChart = echarts.init(chartDom, currentTheme);
    
    const option = {
        tooltip: {
            trigger: 'axis',
            axisPointer: {
                type: 'shadow'
            }
        },
        grid: {
            left: '3%',
            right: '4%',
            bottom: '3%',
            containLabel: true
        },
        xAxis: {
            type: 'category',
            data: nombres,
            axisLabel: {
                interval: 0,
                rotate: 30
            }
        },
        yAxis: {
            type: 'value',
            name: 'Unidades'
        },
        series: [
            {
                name: 'Unidades Vendidas',
                type: 'bar',
                data: unidades,
                itemStyle: {
                    color: new echarts.graphic.LinearGradient(0, 0, 0, 1, [
                        { offset: 0, color: '#83bff6' },
                        { offset: 0.5, color: '#188df0' },
                        { offset: 1, color: '#188df0' }
                    ])
                },
                emphasis: {
                    itemStyle: {
                        color: new echarts.graphic.LinearGradient(0, 0, 0, 1, [
                            { offset: 0, color: '#2378f7' },
                            { offset: 0.7, color: '#2378f7' },
                            { offset: 1, color: '#83bff6' }
                        ])
                    }
                }
            }
        ]
    };
    
    myChart.setOption(option);
    charts.topProductosChart = myChart;
}

function createVentasMensualesChart(data) {
    const meses = data.map(d => d.mes);
    const ingresos = data.map(d => d.ingresos);
    const unidades = data.map(d => d.productos_vendidos);
    
    const chartDom = document.getElementById('ventasMensualesChart');
    const myChart = echarts.init(chartDom, currentTheme);
    
    const option = {
        tooltip: {
            trigger: 'axis',
            axisPointer: {
                type: 'cross',
                label: {
                    backgroundColor: '#6a7985'
                }
            }
        },
        legend: {
            data: ['Ingresos', 'Unidades Vendidas']
        },
        grid: {
            left: '3%',
            right: '4%',
            bottom: '3%',
            containLabel: true
        },
        xAxis: [
            {
                type: 'category',
                boundaryGap: false,
                data: meses
            }
        ],
        yAxis: [
            {
                type: 'value',
                name: 'Ingresos ($)',
                position: 'left'
            },
            {
                type: 'value',
                name: 'Unidades',
                position: 'right'
            }
        ],
        series: [
            {
                name: 'Ingresos',
                type: 'line',
                smooth: true,
                yAxisIndex: 0,
                data: ingresos,
                areaStyle: {
                    opacity: 0.3
                },
                itemStyle: {
                    color: '#1a73e8'
                }
            },
            {
                name: 'Unidades Vendidas',
                type: 'line',
                smooth: true,
                yAxisIndex: 1,
                data: unidades,
                areaStyle: {
                    opacity: 0.3
                },
                itemStyle: {
                    color: '#34a853'
                }
            }
        ]
    };
    
    myChart.setOption(option);
    charts.ventasMensualesChart = myChart;
}

function createInventarioChart(data) {
    const categorias = {};
    data.forEach(producto => {
        if (!categorias[producto.categoria]) {
            categorias[producto.categoria] = {
                name: producto.categoria,
                value: 0,
                children: []
            };
        }
        
        categorias[producto.categoria].value += producto.stock;
        categorias[producto.categoria].children.push({
            name: producto.nombre,
            value: producto.stock
        });
    });
    
    const chartData = Object.values(categorias);
    
    const chartDom = document.getElementById('inventarioChart');
    const myChart = echarts.init(chartDom, currentTheme);
    
    const option = {
        tooltip: {
            formatter: function(info) {
                const value = info.value;
                const name = info.name;
                return `${name}: ${value} unidades`;
            }
        },
        series: [
            {
                type: 'treemap',
                data: chartData,
                label: {
                    show: true,
                    formatter: '{b}'
                },
                upperLabel: {
                    show: true,
                    height: 30
                },
                itemStyle: {
                    borderColor: '#fff'
                },
                levels: [
                    {
                        itemStyle: {
                            borderWidth: 0,
                            gapWidth: 5
                        }
                    },
                    {
                        itemStyle: {
                            gapWidth: 1
                        }
                    },
                    {
                        colorSaturation: [0.35, 0.5],
                        itemStyle: {
                            gapWidth: 1,
                            borderColorSaturation: 0.6
                        }
                    }
                ]
            }
        ]
    };
    
    myChart.setOption(option);
    charts.inventarioChart = myChart;
}

function setupThemeToggle() {
    const themeToggle = document.getElementById('themeToggle');
    
    themeToggle.addEventListener('click', () => {
        if (currentTheme === 'light') {
            document.body.classList.add('dark-theme');
            currentTheme = 'dark';
            themeToggle.textContent = 'Tema Claro';
        } else {
            document.body.classList.remove('dark-theme');
            currentTheme = 'light';
            themeToggle.textContent = 'Tema Oscuro';
        }
        
        Object.values(charts).forEach(chart => {
            chart.dispose();
        });
        
        initCharts();
    });
}

window.addEventListener('resize', () => {
    Object.values(charts).forEach(chart => {
        chart.resize();
    });
});

document.addEventListener('DOMContentLoaded', initCharts);