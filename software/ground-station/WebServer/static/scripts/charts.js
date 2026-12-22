const chart_data_points = 60;

var timeline_mode = null;
var charts_map = new Map();

var timelines = {
    "absolute": [],
    "relative": []
};

export function SetTimelineMode(new_timeline_mode) {
    if (new_timeline_mode == timeline_mode) return;
    
    const buttons = document.querySelectorAll(".chart-timeline-selector-btn");

    buttons.forEach((button) => {
        button.classList.remove("active");

        if (button.dataset.mode == new_timeline_mode) {
            button.classList.add("active");
        }
    });

    charts_map.forEach((charts, key, map) => {
        if (!charts) return;

        charts.forEach((chart) => {
            if (new_timeline_mode == "absolute") {
                chart.data.labels = timelines.absolute;
            }
            else {
                chart.data.labels = timelines.relative;
            }
            chart.update();
        });
    });

    timeline_mode = new_timeline_mode;
}

export function UpdateGraph(label, value, graph_name) {
    const charts = charts_map.get(graph_name);

    if (!charts) return;

    if (value == null || value == "N/A") {
        value = 0;
    }

    timelines.absolute = timelines.absolute.splice(1 - chart_data_points);
    timelines.absolute.push(label);

    charts.forEach((chart) => {
        if (timeline_mode == "absolute") {
            chart.data.labels = timelines.absolute;
        }
        chart.data.datasets[0].data = chart.data.datasets[0].data.splice(1 - chart_data_points);
        chart.data.datasets[0].data.push(value);
        chart.update();
    });
}

function SetupTimelines() {
    timelines.absolute = Array(chart_data_points).fill(' ');
    for (var i = 0; i < chart_data_points; i++) {
        timelines.relative.push(chart_data_points - i - 1);
    }

    const buttons = document.querySelectorAll(".chart-timeline-selector-btn");
    buttons.forEach((button) => {
        button.addEventListener("click", () => { SetTimelineMode(button.dataset.mode); });
    });
}

export function SetupCharts() {
    if (chart_data_points <= 2) {
        console.log("Amount of datapoints in charts is too low! (" + chart_data_points + ")");
    }

    SetupTimelines();

    const chart_canvases = document.querySelectorAll(".data-graph");

    chart_canvases.forEach((canvas) => {
        const chart = new Chart(canvas, {
            type: 'line',
            data: {
                labels: [],
                datasets: [{
                    data: Array(chart_data_points).fill(0)
                }]
            },
            options: {
                responsive: true,
                maintainAspectRatio: false,
                animation: {
                    duration: 0, // general animation time
                },
                hover: {
                    animationDuration: 0, // duration of animations when hovering an item
                },
                responsiveAnimationDuration: 0, // animation duration after a resize

                plugins: {
                    legend: {
                        display: false
                    }
                },
                scales : {
                    x: {
                        ticks: {
                            font: {
                                size: 10
                            }
                        }
                    },
                    y : {
                        beginAtZero: true,
                        grid: {
                            color: (context) =>
                            context.tick.value === 0 ? '#000' : '#ddd',
                            lineWidth: (context) =>
                            context.tick.value === 0 ? 2 : 1
                        }
                    }
                },
                elements: {
                    point: {
                        radius: 2,
                        hoverRadius: 5
                    }
                }
            }
        });

        charts_map.getOrInsert(canvas.dataset.data_name, []).push(chart);
    });

    SetTimelineMode("absolute");
}