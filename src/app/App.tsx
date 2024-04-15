import { Suspense } from 'react'
import { Outlet } from 'react-router-dom'
import { I18nProvider } from '../_metronic/i18n/i18nProvider'
import { LayoutProvider, LayoutSplashScreen } from '../_metronic/layout/core'
import { MasterInit } from '../_metronic/layout/MasterInit'
import { AuthInit } from './modules/auth'
import { CategoriesProvider } from './context/CategoriesContext'
import './App.css'
import "react-toastify/dist/ReactToastify.css";
import { ToastContainer } from '@mbs-dev/react-helpers'
import { MarquesProvider } from './context/MarquesContext'

const App = () => {
  return (
    <Suspense fallback={<LayoutSplashScreen />}>
      <I18nProvider>
        <LayoutProvider>
          <CategoriesProvider>
            <MarquesProvider>
              <AuthInit>
                <ToastContainer />
                <Outlet />
                <MasterInit />
              </AuthInit>
            </MarquesProvider>
          </CategoriesProvider>
        </LayoutProvider>
      </I18nProvider>
    </Suspense>

  )
}

export { App }