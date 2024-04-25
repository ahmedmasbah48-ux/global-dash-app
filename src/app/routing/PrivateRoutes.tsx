import { lazy, FC, Suspense } from 'react'
import { Route, Routes, Navigate } from 'react-router-dom'
import { MasterLayout } from '../../_metronic/layout/MasterLayout'
import TopBarProgress from 'react-topbar-progress-indicator'
import { DashboardWrapper } from '../pages/dashboard/DashboardWrapper'
import { MenuTestPage } from '../pages/MenuTestPage'
import { getCSSVariableValue } from '../../_metronic/assets/ts/_utils'
import { WithChildren } from '../../_metronic/helpers'
import BuilderPageWrapper from '../pages/layout-builder/BuilderPageWrapper'
import AddCategorie from '../pages/Categorie/AddCategorie'
import AddProductWeight from '../pages/PoidProduit/AddProductWeight'
import UpdateProductWeight from '../pages/PoidProduit/UpdateProductWeight'
import ProductWeightList from '../pages/PoidProduit/ProductWeightList'
import CategorieList from '../pages/Categorie/CategorieList'
import AddProduct from '../pages/Product/AddProduct'
import ProductList from '../pages/Product/ProductList'
import AddSlider from '../pages/Slider/AddSlider'
import SlidersList from '../pages/Slider/SlidersList'
import UsersList from '../pages/User/UsersList'
import AddCodePromo from '../pages/CodePromo/AddCodePromo'
import CodePromoList from '../pages/CodePromo/CodePromoList'
import UpdateCodePromo from '../pages/CodePromo/UpdateCodePromo'
import ReviewsList from '../pages/Reviews/ReviewsList'
import OrderList from '../pages/Order/OrderList'
import UpdateCategorie from '../pages/Categorie/UpdateCategorie'
import UpdateSlider from '../pages/Slider/UpdateSlider'
import AddPromotion from '../pages/Promotion/AddPromotion'
import PromotionList from '../pages/Promotion/PromotionList'
import UpdatePromotion from '../pages/Promotion/UpdatePromotion'
import UpdateProduct from '../pages/Product/UpdateProduct'
import AddPack from '../pages/Pack/AddPack'
import PackList from '../pages/Pack/PackList'
import UpdatePack from '../pages/Pack/UpdatePack'
import EmailsList from '../pages/Email/EmailsList'
import EmailResponse from '../pages/Email/EmailResponse'
import OrderItem from '../pages/Order/OrderItem'
import AddVariant from '../pages/Variant/AddVariant'
import VariantList from '../pages/Variant/VariantList'
import UpdateVariant from '../pages/Variant/UpdateVariant'
import ProductDetails from '../pages/Product/ProductDetails'
import AddBlog from '../pages/Blog/AddBlog'
import BlogList from '../pages/Blog/BlogList'
import AddSpecialOffer from '../pages/SpecialOffer/AddSpecialOffer'
import SpecialOffersList from '../pages/SpecialOffer/SpecialOffersList'
import UpdateSpecialOffer from '../pages/SpecialOffer/UpdateSpecialOffer'
import UpdateBlog from '../pages/Blog/UpdateBlog'
import OfflineOrderList from '../pages/OfflineOrder/OfflineOrderList'
import AddAdmin from '../pages/User/AddAdmin'

const PrivateRoutes = () => {
  const ProfilePage = lazy(() => import('../modules/profile/ProfilePage'))
  const WizardsPage = lazy(() => import('../modules/wizards/WizardsPage'))
  const AccountPage = lazy(() => import('../modules/accounts/AccountPage'))
  const WidgetsPage = lazy(() => import('../modules/widgets/WidgetsPage'))
  const ChatPage = lazy(() => import('../modules/apps/chat/ChatPage'))
  const UsersPage = lazy(() => import('../modules/apps/User/UsersPage'))

  return (
    <Routes>
      <Route element={<MasterLayout />}>
        {/* Redirect to Dashboard after success login/registartion */}
        <Route path='auth/*' element={<Navigate to='/dashboard' />} />
        {/* Pages */}
        <Route path='dashboard' element={<DashboardWrapper />} />
        <Route
          path='builder'
          element={
            <SuspensedView>
              <BuilderPageWrapper />
            </SuspensedView>
          }
        />
        <Route path='menu-test' element={<MenuTestPage />} />
        {/* Lazy Modules */}
        <Route
          path='pages/profile/*'
          element={
            <SuspensedView>
              <ProfilePage />
            </SuspensedView>
          }
        />
        <Route
          path='pages/wizards/*'
          element={
            <SuspensedView>
              <WizardsPage />
            </SuspensedView>
          }
        />
        <Route
          path='widgets/*'
          element={
            <SuspensedView>
              <WidgetsPage />
            </SuspensedView>
          }
        />
        <Route
          path='account/*'
          element={
            <SuspensedView>
              <AccountPage />
            </SuspensedView>
          }
        />

        {/* Marque */}
        <Route
          path="/poid-produit/add-poid-produit"
          element={<AddProductWeight />}
        />

        <Route
          path="/poid-produit/poids-produits-list"
          element={<ProductWeightList />}
        />

        <Route
          path="/marque/update-marque/:id"
          element={<UpdateProductWeight />}
        />

        {/* Categorie */}
        <Route
          path="/categorie/add-categorie"
          element={<AddCategorie />}
        />

        <Route
          path="/categorie/categorie-list"
          element={<CategorieList />}
        />

        <Route
          path="/categorie/update-categorie/:id"
          element={<UpdateCategorie />}
        />

        {/* codepromo */}
        <Route
          path="/codepromo/add-codepromo"
          element={<AddCodePromo />}
        />

        <Route
          path="/codepromo/codepromo-list"
          element={<CodePromoList />}
        />

        <Route
          path="/codepromo/update-codepromo/:id"
          element={<UpdateCodePromo />}
        />

        {/* Promotion */}
        <Route
          path="/promotion/add-promotion"
          element={<AddPromotion />}
        />

        <Route
          path="/promotion/promotion-list"
          element={< PromotionList />}
        />

        <Route
          path="/promotion/update-promotion/:id"
          element={<UpdatePromotion />}
        />

        {/* Pack */}
        <Route
          path="/pack/add-pack"
          element={<AddPack />}
        />

        <Route
          path="/pack/pack-list"
          element={< PackList />}
        />

        <Route
          path="/pack/update-Pack/:id"
          element={<UpdatePack />}
        />

        {/* product */}
        <Route
          path="/product/add-product"
          element={<AddProduct />}
        />

        <Route
          path="/product/product-list"
          element={<ProductList />}
        />

        <Route
          path="/product/product-details/:id"
          element={<ProductDetails />}
        />

        <Route
          path="/product/update-product/:id"
          element={<UpdateProduct />}
        />

        {/* variant */}
        <Route
          path="/variant/add-variant"
          element={<AddVariant />}
        />

        <Route
          path="/variant/add-variant/:id"
          element={<AddVariant />}
        />

        <Route
          path="/variant/variant-list"
          element={<VariantList />}
        />

        <Route
          path="/variant/update-variant/:id"
          element={<UpdateVariant />}
        />

        {/* slider */}
        <Route
          path="/slider/add-slider"
          element={<AddSlider />}
        />

        <Route
          path="/slider/slider-list"
          element={<SlidersList />}
        />

        <Route
          path="/slider/update-slider/:id"
          element={<UpdateSlider />}
        />

        {/* SpecialOffer */}
        <Route
          path="/special-offer/add-special-offer"
          element={<AddSpecialOffer />}
        />

        <Route
          path="/special-offer/special-offer-list"
          element={<SpecialOffersList />}
        />

        <Route
          path="/special-offer/update-special-offer/:id"
          element={<UpdateSpecialOffer />}
        />

        {/* User/Admin */}
        <Route
          path="/user/add-user"
          element={<AddAdmin />}
        />

        <Route
          path="/user/user-list"
          element={<UsersList />}
        />

        <Route
          path="/reviews/reviews-list"
          element={<ReviewsList />}
        />

        {/* Order */}
        <Route
          path="/admin/order/order-list"
          element={<OrderList />}
        />

        <Route
          path="/order/order-details/:id"
          element={<OrderItem />}
        />

        {/* OfflineOrder */}
        <Route
          path="/admin/offlne-order/order-list"
          element={<OfflineOrderList />}
        />

        {/* Email */}
        <Route
          path="/email/email-list"
          element={<EmailsList />}
        />

        <Route
          path="/email/email-response/:id"
          element={<EmailResponse />}
        />

        {/* blog */}
        <Route
          path="/blog/add-blog"
          element={<AddBlog />}
        />

        <Route
          path="/blog/blog-list"
          element={<BlogList />}
        />

        <Route
          path="/blog/update-blog/:id"
          element={<UpdateBlog />}
        />


        <Route
          path='apps/chat/*'
          element={
            <SuspensedView>
              <ChatPage />
            </SuspensedView>
          }
        />
        <Route
          path='apps/user/*'
          element={
            <SuspensedView>
              <UsersPage />
            </SuspensedView>
          }
        />
        {/* Page Not Found */}
        <Route path='*' element={<Navigate to='/error' />} />


      </Route>
    </Routes>
  )
}

const SuspensedView: FC<WithChildren> = ({ children }) => {
  const baseColor = getCSSVariableValue('--bs-primary')
  TopBarProgress.config({
    barColors: {
      '0': baseColor,
    },
    barThickness: 1,
    shadowBlur: 5,
  })
  return <Suspense fallback={<TopBarProgress />}>{children}</Suspense>
}

export { PrivateRoutes }