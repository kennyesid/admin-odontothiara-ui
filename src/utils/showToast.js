/**
 * Genera una notificación visual (Toast) con Tailwind CSS
 * @param {string} title Título de la notificación
 * @param {string} message Cuerpo del mensaje
 * @param {'success' | 'error' | 'info'} type Tipo de alerta
 */
export const showToast = (title = '', message = '', type = 'success') => {
  const container = document.createElement('div');

  const stylesByType = {
    success: {
      border: 'border-l-emerald-500',
      badge: 'bg-emerald-100 text-emerald-800',
      label: title || 'Éxito',
    },
    error: {
      border: 'border-l-rose-500',
      badge: 'bg-rose-100 text-rose-800',
      label: title || 'Error',
    },
    info: {
      border: 'border-l-sky-500',
      badge: 'bg-sky-100 text-sky-800',
      label: title || 'Información',
    },
  };

  const current = stylesByType[type] || stylesByType.success;

  container.className = [
    'fixed top-6 left-1/2 -translate-x-1/2 min-w-[320px] max-w-md',
    'bg-white border border-gray-200 border-l-4',
    current.border,
    'rounded-xl shadow-xl z-[100]',
    'transition-all duration-300 ease-out -translate-y-4 opacity-0',
  ].join(' ');

  container.innerHTML = `
    <div class="relative flex items-center p-4 pr-8">
      <button
        type="button"
        aria-label="Cerrar notificación"
        class="toast-close-btn absolute top-2 right-2 p-1 text-gray-400 hover:text-gray-700 hover:bg-gray-100 rounded-full transition-colors cursor-pointer"
      >
        <svg
          xmlns="http://www.w3.org/2000/svg"
          class="w-3.5 h-3.5"
          viewBox="0 0 20 20"
          fill="currentColor"
        >
          <path
            fill-rule="evenodd"
            d="M4.293 4.293a1 1 0 011.414 0L10 8.586l4.293-4.293a1 1 0 111.414 1.414L11.414 10l4.293 4.293a1 1 0 01-1.414 1.414L10 11.414l-4.293 4.293a1 1 0 01-1.414-1.414L8.586 10 4.293 5.707a1 1 0 010-1.414z"
            clip-rule="evenodd"
          />
        </svg>
      </button>

      <img
        class="object-cover w-11 h-11 rounded-lg shrink-0 border border-gray-100"
        src="https://randomuser.me/api/portraits/women/71.jpg"
        alt=""
      />

      <div class="ml-3 min-w-0 flex-1">
        <span class="inline-block text-xs font-semibold px-2 py-0.5 rounded ${current.badge}">
          ${current.label}
        </span>
        <p class="mt-1 text-sm text-gray-600 break-words">
          ${message || ''}
        </p>
      </div>
    </div>
  `;

  const removeToast = () => {
    container.classList.add('opacity-0', '-translate-y-2');
    container.classList.remove('opacity-100', 'translate-y-0');
    setTimeout(() => {
      container.remove();
    }, 300);
  };

  container.querySelector('.toast-close-btn')?.addEventListener('click', removeToast);

  document.body.appendChild(container);

  requestAnimationFrame(() => {
    requestAnimationFrame(() => {
      container.classList.remove('-translate-y-4', 'opacity-0');
      container.classList.add('translate-y-0', 'opacity-100');
    });
  });

  setTimeout(removeToast, 8000);
};



// /**
//  * Genera una notificación visual (Toast) elegante con Tailwind CSS
//  * @param {string} title Título de la notificación
//  * @param {string} message Cuerpo del mensaje
//  * @param {'success' | 'error' | 'info'} type Tipo de alerta
//  */
// export const showToast = (title, message, type = 'success') => {
//   const container = document.createElement('div');

//   const colors = {
//     success: 'bg-green-100 text-green-800',
//     error: 'border-red-500 text-red-700 bg-red-50',
//     info: 'border-blue-500 text-blue-700 bg-blue-50'
//   };

//   container.className = `bg-white fixed top-6 left-1/2 -translate-x-1/2 min-w-[320px] max-w-md rounded-xl border-l-4 shadow-lg z-[100] transition-all duration-500 ease-out transform translate-y-[-20px] opacity-0`;

//   container.innerHTML = `
//     <div class="relative border border-gray-200 rounded-lg shadow-lg">
//       <button onClick='return this.parentNode.remove()'
//         class="absolute p-1 bg-gray-100 border border-gray-300 rounded-full -top-1 -right-1"
//       >
//         <svg
//           xmlns="http://www.w3.org/2000/svg"
//           class="w-3 h-3"
//           viewBox="0 0 20 20"
//           fill="currentColor"
//         >
//           <path
//             fill-rule="evenodd"
//             d="M4.293 4.293a1 1 0 011.414 0L10 8.586l4.293-4.293a1 1 0 111.414 1.414L11.414 10l4.293 4.293a1 1 0 01-1.414 1.414L10 11.414l-4.293 4.293a1 1 0 01-1.414-1.414L8.586 10 4.293 5.707a1 1 0 010-1.414z"
//             clip-rule="evenodd"
//           />
//         </svg>
//       </button>
    
//       <div class="flex items-center p-4">
//         <img
//           class="object-cover w-12 h-12 rounded-lg"
//           src="https://randomuser.me/api/portraits/women/71.jpg"
//           alt=""
//         />
    
//         <div class="ml-3 overflow-hidden">
//           <span class="bg-green-100 text-green-800 text-xs font-medium px-1.5 py-0.5 rounded">Success</span>
          
//           <p class="max-w-xs text-sm text-gray-500 truncate px-1">
//             Lorem ipsum dolor sit amet, consectetur adipisicing elit. Eveniet,
//             laborum?
//           </p>
//         </div>
//       </div>
//     </div>
//   `;

//   document.body.appendChild(container);

//   // Animación de entrada
//   requestAnimationFrame(() => {
//     container.classList.remove('translate-y-[-20px]', 'opacity-0');
//     container.classList.add('translate-y-0', 'opacity-100');
//   });

//   // Auto-eliminación con animación de salida
//   setTimeout(() => {
//     container.classList.add('opacity-0', 'translate-y-[-10px]');
//     setTimeout(() => container.remove(), 500);
//   }, 8000);
// };