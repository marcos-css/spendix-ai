import Chart from 'react-apexcharts'


const SpendingsChart = ({ chartData, loading }) => {

    if (loading) return <div className="text-gray-400 w-full h-full flex items-center justify-center">Cargando gráfica...</div>;
    if (chartData.series.length === 0) return (
        <div className="p-10 text-center bg-white rounded-2xl border border-gray-100 h-full flex items-center justify-center shadow">
            <p className="text-gray-400">No hay gastos registrados aún</p>
        </div>
    );

    return (
        <div className="w-full h-full flex flex-col justify-center p-4 gap-3 [&_svg]:!overflow-visible">
            <h3 className="text-xl font-semibold mb-4 text-left">Gastos</h3>
            <div className="flex-1 flex items-center justify-center w-full h-full">
                <Chart
                    options={chartData.options}
                    series={chartData.series}
                    type="donut"
                    width="100%"
                    height="100%"
                />
            </div>
        </div>
    );
};

export default SpendingsChart