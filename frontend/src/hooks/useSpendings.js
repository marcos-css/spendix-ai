import { useState, useEffect, useCallback } from 'react';
import api from '../api/axios';

export const useSpendings = (token) => {
    const [loading, setLoading] = useState(true);
    const [chartData, setChartData] = useState({
        series: [],
        options: {
            chart: {
                type: 'donut',
                dropShadow: {
                    enabled: true,
                    enabledOnSeries: undefined,
                    top: 0,
                    left: 0,
                    blur: 10,
                    color: ['#0048ffff', '#00ffaaff', '#ffa200ff', '#ff0000ff', '#9CA3AF'],
                    opacity: 1
                }
            },
            stroke: {
                width: 0
            },
            labels: [],
            colors: ['#3B82F6', '#10B981', '#F59E0B', '#EF4444', '#9CA3AF'],
            fill: {
                type: 'gradient',
                gradient: {
                    shade: 'light',
                    type: 'vertical',
                    shadeIntensity: 0.5,
                    gradientToColors: undefined,
                    inverseColors: true,
                    opacityFrom: 0.85,
                    opacityTo: 0.85,
                    stops: [0, 100]
                }
            },
            dataLabels: { enabled: false },
            legend: { position: 'bottom' },
            plotOptions: {
                pie: {
                    expandOnClick: false,
                    donut: {
                        size: '75%',
                        labels: {
                            show: true,
                            name: {
                                show: true,
                            },
                            value: {
                                show: true,
                                formatter: function (val) {
                                    return `$${parseFloat(val).toFixed(2)}`;
                                }
                            },
                            total: {
                                show: true,
                                label: 'Total',
                                color: '#374151',
                                formatter: function (w) {
                                    const total = w.globals.seriesTotals.reduce((a, b) => a + b, 0);
                                    return `$${total.toFixed(2)}`;
                                }
                            }
                        }
                    }
                }
            },
            tooltip: {
                y: {
                    formatter: function (val) {
                        return `$${val.toFixed(2)}`;
                    }
                }
            }
        }
    });

    const fetchStats = useCallback(async () => {
        if (!token) return;
        try {
            setLoading(true);
            const res = await api.get('spendings-stats/', {
                headers: { Authorization: `Token ${token}` }
            });

            const { labels, series } = res.data.grafica_dona;

            setChartData(prev => ({
                ...prev,
                series: series,
                options: {
                    ...prev.options,
                    labels: labels
                }
            }));
        } catch (error) {
            console.error("Error al cargar gráfica:", error);
        } finally {
            setLoading(false);
        }
    }, [token]);

    useEffect(() => {
        fetchStats();
    }, [fetchStats]);

    return { chartData, loading, refetch: fetchStats };
};
