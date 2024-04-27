import { useIntl } from 'react-intl'
import { AsideMenuItemWithSub } from './AsideMenuItemWithSub'
import { AsideMenuItem } from './AsideMenuItem'
import { BiCategory } from 'react-icons/bi'

export function AsideMenuMain() {
  const intl = useIntl()

  return (
    <>
      <AsideMenuItem
        to='/dashboard'
        icon='/media/icons/duotune/general/gen025.svg'
        title={intl.formatMessage({ id: 'MENU.DASHBOARD' })}
      />
      <div className='menu-item'>
        <div className='menu-content pt-8 pb-2'>
          <span className='menu-section text-muted text-uppercase fs-8 ls-1'>Global Dashboard</span>
        </div>
      </div>

      {/*----------- Order Start */}
      <AsideMenuItemWithSub
        to='/pages/Order'
        title='Commandes'
        reactIcon={<BiCategory className='react-icon' />}
      >
        {/*----------- <AsideMenuItem to='/order/add-order' title='Ajouter order' hasBullet={true} /> */}
        <AsideMenuItem to='/admin/order/order-list' title='Liste Des Commandes' hasBullet={true} />
      </AsideMenuItemWithSub>
      {/*----------- Order End */}

      {/*----------- Offline Start */}
      <AsideMenuItemWithSub
        to='/pages/OfflineOrder'
        title='Commandes Offline'
        reactIcon={<BiCategory className='react-icon' />}
      >
        {/*----------- <AsideMenuItem to='/order/add-order' title='Ajouter order' hasBullet={true} /> */}
        <AsideMenuItem to='/admin/offlne-order/order-list' title='Liste Des Commandes' hasBullet={true} />
      </AsideMenuItemWithSub>
      {/*----------- Offline End */}

      {/*----------- Marque Start */}
      <AsideMenuItemWithSub
        to='/pages/Poid-produit'
        title='Poids Produits'
        reactIcon={<BiCategory className='react-icon' />}
      >
        <AsideMenuItem to='/poid-produit/add-poid-produit' title='Ajouter Poid Produit' hasBullet={true} />
        <AsideMenuItem to='/poid-produit/poids-produits-list' title='Liste Des poids Produits' hasBullet={true} />
      </AsideMenuItemWithSub>
      {/*----------- Marque End */}

      {/*----------- Categorie Start */}
      <AsideMenuItemWithSub
        to='/pages/Categorie'
        title='Categories'
        reactIcon={<BiCategory className='react-icon' />}
      >
        <AsideMenuItem to='/categorie/add-categorie' title='Ajouter Categorie' hasBullet={true} />
        <AsideMenuItem to='/categorie/categorie-list' title='Liste Des Categories' hasBullet={true} />
      </AsideMenuItemWithSub>
      {/*----------- Categorie End */}

      {/*----------- Product Start */}
      <AsideMenuItemWithSub
        to='/pages/Product'
        title='Produits'
        reactIcon={<BiCategory className='react-icon' />}
      >
        <AsideMenuItem to='/product/add-product' title='Ajouter Produit' hasBullet={true} />
        <AsideMenuItem to='/product/product-list' title='Liste Des Produits' hasBullet={true} />
      </AsideMenuItemWithSub>
      {/*----------- Product End */}

      {/*----------- variant Start */}
      {/* <AsideMenuItemWithSub
        to='/pages/Variant'
        title='Variantes'
        reactIcon={<BiCategory className='react-icon' />}
      >
        <AsideMenuItem to='/variant/add-variant' title='Ajouter Variante' hasBullet={true} />
        <AsideMenuItem to='/variant/variant-list' title='Liste Des Variantes' hasBullet={true} />
      </AsideMenuItemWithSub> */}
      {/*----------- variant End */}

      {/*----------- Pack Start */}
      <AsideMenuItemWithSub
        to='/pages/Pack'
        title='Packs'
        reactIcon={<BiCategory className='react-icon' />}
      >
        <AsideMenuItem to='/pack/add-pack' title='Ajouter Pack' hasBullet={true} />
        <AsideMenuItem to='/pack/pack-list' title='Liste Des Packs' hasBullet={true} />
      </AsideMenuItemWithSub>
      {/*----------- Pack End */}

      {/*----------- slider Start */}
      {/* <AsideMenuItemWithSub
        to='/pages/Slider'
        title='Sliders'
        reactIcon={<BiCategory className='react-icon' />}
      >
        <AsideMenuItem to='/slider/add-slider' title='Ajouter Slider' hasBullet={true} />
        <AsideMenuItem to='/slider/slider-list' title='Liste Des Sliders' hasBullet={true} />
      </AsideMenuItemWithSub> */}
      {/*----------- slider End */}

      {/*----------- specialoffer Start */}
      <AsideMenuItemWithSub
        to='/pages/SpecialOffer'
        title='Offres Spéciales'
        reactIcon={<BiCategory className='react-icon' />}
      >
        <AsideMenuItem to='/special-offer/add-special-offer' title='Ajouter Offre spéciale' hasBullet={true} />
        <AsideMenuItem to='/special-offer/special-offer-list' title='Liste Des Offres spéciales' hasBullet={true} />
      </AsideMenuItemWithSub>
      {/*----------- slider End */}


      {/*----------- Code Promo Start */}
      {/* <AsideMenuItemWithSub
        to='/pages/CodePromo'
        title='Codes Promo'
        reactIcon={<BiCategory className='react-icon' />}
      >
        <AsideMenuItem to='/codepromo/add-codepromo' title='Ajouter Code Promo' hasBullet={true} />
        <AsideMenuItem to='/codepromo/codepromo-list' title='Liste Des Codes Promo' hasBullet={true} />
      </AsideMenuItemWithSub> */}
      {/*----------- Code Promo End */}

      {/*----------- Promotion Start */}
      {/* <AsideMenuItemWithSub
        to='/pages/Promotion'
        title='Promotions'
        reactIcon={<BiCategory className='react-icon' />}
      >
        <AsideMenuItem to='/promotion/add-promotion' title='Ajouter Promotion' hasBullet={true} />
        <AsideMenuItem to='/promotion/promotion-list' title='Liste Des Promotions' hasBullet={true} />
      </AsideMenuItemWithSub> */}
      {/*----------- Promotion End */}

      {/*----------- Blog Start */}
      <AsideMenuItemWithSub
        to='/pages/Blog'
        title='Actus'
        reactIcon={<BiCategory className='react-icon' />}
      >
        <AsideMenuItem to='/blog/add-blog' title='Ajouter Actus' hasBullet={true} />
        <AsideMenuItem to='/blog/blog-list' title='Liste Des Actus' hasBullet={true} />
      </AsideMenuItemWithSub>
      {/* ----------- Blog End */}

      {/*----------- Reviews Start */}
      <AsideMenuItemWithSub
        to='/pages/Reviews'
        title='Avis'
        reactIcon={<BiCategory className='react-icon' />}
      >
        <AsideMenuItem to='/reviews/reviews-list' title='Liste Des Avis' hasBullet={true} />
      </AsideMenuItemWithSub>
      {/*----------- Reviews End */}

      {/*----------- user Start */}
      <AsideMenuItemWithSub
        to='/pages/User'
        title='Utilisateurs'
        reactIcon={<BiCategory className='react-icon' />}
      >
        <AsideMenuItem to='/user/add-user' title='Ajouter Un Administrateur' hasBullet={true} />
        <AsideMenuItem to='/user/user-list' title='Liste Des Utilisateurs' hasBullet={true} />
      </AsideMenuItemWithSub>
      {/*----------- user End */}

      {/*----------- Email Start */}
      <AsideMenuItemWithSub
        to='/pages/Email'
        title='Emails'
        reactIcon={<BiCategory className='react-icon' />}
      >
        <AsideMenuItem to='/email/email-list' title='Liste Des Emails' hasBullet={true} />
      </AsideMenuItemWithSub>
      {/*----------- Email End */}

    </>
  )
}
