import React from 'react';

export const TestComponent: React.FC = () => {
  return (
    <div className='min-h-screen bg-gray-50 p-8'>
      <div className='max-w-4xl mx-auto'>
        {/* Header */}
        <div className='text-center mb-8'>
          <h1 className='text-4xl font-bold text-gray-900 mb-4'>
            🎬 PM Studio Audiovisual
          </h1>
          <p className='text-xl text-gray-600'>
            Configuración del proyecto completada exitosamente
          </p>
        </div>

        {/* Cards de verificación */}
        <div className='grid grid-cols-1 md:grid-cols-3 gap-6 mb-8'>
          {/* Tailwind CSS */}
          <div className='card'>
            <div className='text-center'>
              <div className='w-12 h-12 bg-green-100 rounded-full flex items-center justify-center mx-auto mb-4'>
                <span className='text-2xl'>✅</span>
              </div>
              <h3 className='text-lg font-semibold text-gray-900 mb-2'>
                Tailwind CSS
              </h3>
              <p className='text-gray-600 text-sm'>
                Estilos y componentes funcionando
              </p>
            </div>
          </div>

          {/* TypeScript */}
          <div className='card'>
            <div className='text-center'>
              <div className='w-12 h-12 bg-blue-100 rounded-full flex items-center justify-center mx-auto mb-4'>
                <span className='text-2xl'>🔷</span>
              </div>
              <h3 className='text-lg font-semibold text-gray-900 mb-2'>
                TypeScript
              </h3>
              <p className='text-gray-600 text-sm'>
                Tipado y configuración correcta
              </p>
            </div>
          </div>

          {/* Vite */}
          <div className='card'>
            <div className='text-center'>
              <div className='w-12 h-12 bg-purple-100 rounded-full flex items-center justify-center mx-auto mb-4'>
                <span className='text-2xl'>⚡</span>
              </div>
              <h3 className='text-lg font-semibold text-gray-900 mb-2'>Vite</h3>
              <p className='text-gray-600 text-sm'>Build tool configurado</p>
            </div>
          </div>
        </div>

        {/* Botones de prueba */}
        <div className='text-center space-x-4'>
          <button className='btn-primary'>Botón Primario</button>
          <button className='btn-secondary'>Botón Secundario</button>
        </div>

        {/* Input de prueba */}
        <div className='mt-8 max-w-md mx-auto'>
          <input
            type='text'
            placeholder='Input de prueba'
            className='input-field'
          />
        </div>
      </div>
    </div>
  );
};
