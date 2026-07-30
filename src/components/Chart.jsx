import {
  Chart as ChartJS,
  CategoryScale,
  LinearScale,
  BarElement,
  Title,
  Tooltip,
  Legend,
} from "chart.js/auto";
import { Bar } from "react-chartjs-2";

ChartJS.register(
  CategoryScale,
  LinearScale,
  BarElement,
  Title,
  Tooltip,
  Legend,
);

export default function Chart() {
  return (
    <Bar
      data={{
        labels: ["a", "b", "c", "d", "f", "e", "g"],
        datasets: [
          {
            label: "Revenue",
            data: [200, 300, 400, 200, 250],
            borderRadius: 5,
          },
        ],
      }}
      options={{
        responsive: true,
        maintainAspectRatio: false,
        scales: {
          y: {
            min: 0,
            max: 500,
            ticks: {
              stepSize: 100,
              callback: function (value) {
                return value;
              },
            },
          },
        },
        plugins: {
          legend: {
            display: true,
            position: "top",
          },
        },
      }}
    />
  );
}
