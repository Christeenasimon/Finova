import React from 'react';
import { Line, Pie, Bar, Doughnut } from 'react-chartjs-2';
import {
  Chart as ChartJS,
  CategoryScale,
  LinearScale,
  PointElement,
  LineElement,
  BarElement,
  ArcElement,
  Title,
  Tooltip,
  Legend,
  Filler
} from 'chart.js';

// Register Chart.js components
ChartJS.register(
  CategoryScale,
  LinearScale,
  PointElement,
  LineElement,
  BarElement,
  ArcElement,
  Title,
  Tooltip,
  Legend,
  Filler
);

// Common chart styling options
const commonOptions = {
  responsive: true,
  maintainAspectRatio: false,
  plugins: {
    legend: {
      labels: {
        color: '#94A3B8', // slate-400
        font: {
          family: 'Space Grotesk, sans-serif',
          size: 11
        }
      }
    },
    tooltip: {
      backgroundColor: '#0F172A',
      borderColor: 'rgba(255, 255, 255, 0.08)',
      borderWidth: 1,
      titleColor: '#F8FAFC',
      bodyColor: '#F8FAFC',
      titleFont: { family: 'Space Grotesk', weight: 'bold' },
      bodyFont: { family: 'Inter' }
    }
  }
};

const axisOptions = {
  scales: {
    x: {
      grid: {
        color: 'rgba(255, 255, 255, 0.03)',
        drawBorder: false
      },
      ticks: {
        color: '#94A3B8',
        font: { family: 'Space Grotesk' }
      }
    },
    y: {
      grid: {
        color: 'rgba(255, 255, 255, 0.03)',
        drawBorder: false
      },
      ticks: {
        color: '#94A3B8',
        font: { family: 'Space Grotesk' }
      }
    }
  }
};

// 1. Line Chart
export const LineChart = ({ data, options = {} }) => {
  const mergedOptions = {
    ...commonOptions,
    ...axisOptions,
    ...options
  };
  return <Line data={data} options={mergedOptions} />;
};

// 2. Pie Chart
export const PieChart = ({ data, options = {} }) => {
  const pieOptions = {
    ...commonOptions,
    ...options,
    plugins: {
      ...commonOptions.plugins,
      legend: {
        position: 'right',
        labels: {
          color: '#94A3B8',
          font: { family: 'Space Grotesk', size: 11 }
        }
      }
    }
  };
  return <Pie data={data} options={pieOptions} />;
};

// 3. Bar Chart
export const BarChart = ({ data, options = {} }) => {
  const mergedOptions = {
    ...commonOptions,
    ...axisOptions,
    ...options
  };
  return <Bar data={data} options={mergedOptions} />;
};

// 4. Doughnut Chart
export const DoughnutChart = ({ data, options = {} }) => {
  const doughnutOptions = {
    ...commonOptions,
    ...options,
    cutout: '75%',
    plugins: {
      ...commonOptions.plugins,
      legend: {
        position: 'bottom',
        labels: {
          color: '#94A3B8',
          font: { family: 'Space Grotesk', size: 10 }
        }
      }
    }
  };
  return <Doughnut data={data} options={doughnutOptions} />;
};
