import { useEffect, useState } from 'react'
import { PMultiImgUrl, apiUrl, productImgUrl } from '../../helpers/Helpers'
import { ProductProps } from '../../helpers/Props'
import { frCustomeErrorNotify, decodeHtmlTags } from '@mbs-dev/react-helpers'
import { useParams } from 'react-router-dom'
import LoadingScreen from '../../components/Loading/LoadingScreen'
import CardHeader from '../../components/CardHeader'
import QuillEditor from '@mbs-dev/quill-editor'
import useApiRequest from '@mbs-dev/api-request'


const ProductDetails: React.FC = () => {

  const [isloading, setIsLoading] = useState(false)
  const [product, setProduct] = useState<ProductProps>()
  const { id } = useParams()
  const [disponibiliteState, setDisponibiliteState] = useState(1)
  const [bestsellerState, setBestsellerState] = useState(0)
  const [howToUse, setHowToUse] = useState('')
  const [ingredients, setIngredients] = useState('')
  const [description, setDescription] = useState('')
  const { apiRequest } = useApiRequest()

  const fetchProductData = async () => {
    try {
      setIsLoading(true)
      const response = await apiRequest({
        route: `${apiUrl}/products/${id}.json`,
        method: 'GET',
      })

      if (response.status === 200) {
        
        setProduct(response.data)
        if (response.data.description !== undefined) {
          setDescription(decodeHtmlTags(response.data.description))
        }
        else {
          setDescription('')
        }

        if (response.data.howToUse !== undefined) {
          setHowToUse(decodeHtmlTags(response.data.howToUse))
        }
        else {
          setHowToUse('')
        }

        if (response.data.ingredients !== undefined) {
          setIngredients(decodeHtmlTags(response.data.ingredients))
        }
        else {
          setIngredients('')
        }

        setDisponibiliteState(response.data.disponibilite === 'rupture' ? 0 : 1)
        setBestsellerState(response.data.bestseller === 'yes' ? 1 : 0)
        setIsLoading(false)
      }

    } catch {
      frCustomeErrorNotify()
    }
  }
  useEffect(() => {
    fetchProductData()
  }, [])

  return (
    <>
      {
        isloading ?
          <LoadingScreen />
          :
          <>
            <div className='card mb-5 mb-xl-10'>
              <CardHeader target='product' label='Details de Produit' />

              <div id='product' className='collapse show'>
                <form noValidate className='form'>
                  <div className='card-body border-top p-9'>

                    <div className='row mb-6'>
                      <div className='col-lg-6 col-md-6 fv-row'>
                        <label className='col-lg-6 col-md-6 col-form-label fw-bold fs-6'>Nom de produit</label>
                        <input
                          disabled
                          type='text'
                          className='form-control form-control-lg form-control-solid mb-3 mb-lg-0'
                          placeholder='Nom de produit'
                          name='title'
                          value={product?.title}
                        />
                      </div>

                      <div className='col-lg-6 col-md-3 fv-row'>
                        <label className='col-lg-6 col-md-6 col-form-label fw-bold fs-6'>Label</label>

                        <input
                          disabled
                          type='text'
                          className='form-control form-control-lg form-control-solid mb-3 mb-lg-0'
                          placeholder='label '
                          name='label'
                          value={product?.label}
                        />
                      </div>

                    </div>

                    <div className='row mb-6'>

                      <div className='col-lg-3 col-md-6 fv-row'>
                        <label className='col-lg-6 col-md-6 col-form-label fw-bold fs-6'>Prix de vente</label>
                        <input
                          disabled
                          type='text'
                          className='form-control form-control-lg form-control-solid mb-3 mb-lg-0'
                          placeholder='Prix de vente'
                          name='sellingPrice'
                          value={product?.sellingPrice}
                        />
                      </div>

                      <div className='col-lg-3 col-md-6 fv-row'>
                        <label className='col-lg-6 col-md-6 col-form-label fw-bold fs-6'>Prix par kg</label>
                        <input
                          disabled
                          type='text'
                          className='form-control form-control-lg form-control-solid mb-3 mb-lg-0'
                          placeholder="Prix d'achat HT"
                          name='purchasePriceHT'
                          value={product?.purchasePriceHT}
                        />
                      </div>

                      <div className='col-lg-3 col-md-6 fv-row'>
                        <label className='col-lg-6 col-md-6 col-form-label fw-bold fs-6'>
                          Disponibilite
                        </label>
                        <div className='form-check form-check-custom form-check-solid form-check-info'>
                          {
                            disponibiliteState === 1 ?
                              <>
                                <input
                                  type='radio'
                                  name='disponibiliteState'
                                  id='enstock'
                                  className='form-check-input form-check-disponibilite'
                                  checked
                                  onChange={() => undefined}
                                  value={1}
                                />
                                <label htmlFor='enstock' className='fs-5 ms-2 me-4 col-form-label fw-bold'>
                                  En Stock
                                </label>
                              </>
                              :
                              <>
                                <input
                                  type='radio'
                                  name='disponibiliteState'
                                  id='rupture'
                                  className='form-check-input form-check-deactive form-check-disponibilite'
                                  checked
                                  onChange={() => undefined}
                                  value={0}
                                />
                                <label htmlFor='rupture' className='fs-5 ms-2 col-form-label fw-bold'>
                                  Rupture
                                </label>
                              </>
                          }
                        </div>
                      </div>

                      <div className='col-lg-3 col-md-6 fv-row'>
                        <label className='col-lg-6 col-md-6 col-form-label fw-bold fs-6'>
                          Best Seller
                        </label>
                        <div className='form-check form-check-custom form-check-solid form-check-info'>
                          {
                            bestsellerState === 1 ?
                              <>
                                <input
                                  type='radio'
                                  name='bestsellerState'
                                  id='yes'
                                  className='form-check-input form-check-disponibilite'
                                  checked
                                  onChange={() => undefined}
                                  value={1}
                                />
                                <label htmlFor='yes' className='fs-5 ms-2 me-4 col-form-label fw-bold'>
                                  Oui
                                </label>
                              </>
                              :
                              <>
                                <input
                                  type='radio'
                                  name='bestsellerState'
                                  id='none'
                                  className='form-check-input form-check-deactive form-check-disponibilite'
                                  checked
                                  onChange={() => undefined}
                                  value={0}
                                />
                                <label htmlFor='none' className='fs-5 ms-2 col-form-label fw-bold'>
                                  Non
                                </label>
                              </>
                          }

                        </div>
                      </div>

                    </div>

                    <div className="row mb-6">
                      
                    <div className='col-lg-6 col-md-6 fv-row'>
                      <label className='col-lg-6 col-md-6 col-form-label required fw-bold fs-6'>
                        le sous-titre de produit
                      </label>

                      <textarea
                        className='form-control form-control-lg form-control-solid mb-3 mb-lg-0'
                        placeholder='Le sous-description de produit'
                        name='subtitle'
                        value={product?.subtitle}
                        rows={5}
                        style={{resize: 'none'}}
                      ></textarea>  
                    </div>
                    <div className='col-lg-6 col-md-6 fv-row'>
                      <label className='col-lg-6 col-md-6 col-form-label required fw-bold fs-6'>
                        Le sous-description de produit
                      </label>

                      <textarea
                        className='form-control form-control-lg form-control-solid mb-3 mb-lg-0'
                        placeholder='Le sous-description de produit'
                        name='subdescription'
                        value={product?.subdescription}
                        rows={5}
                        style={{resize: 'none'}}
                      ></textarea>  
                    </div>

                    </div>

                    <div className="row mb-6">
                      <div className="col-lg-12 col-md-12 fv-row">
                        <label className='col-lg-6 col-md-6 col-form-label fw-bold fs-6'>Description</label>
                        <QuillEditor
                          value={description}
                          onChange={setDescription}
                        />
                      </div>
                    </div>

                    <div className="row mb-6">
                      <div className="col-lg-12 col-md-12 fv-row">
                        <label className='col-lg-6 col-md-6 col-form-label fw-bold fs-6'>Conseils d'Utilisation</label>
                        <QuillEditor
                          value={howToUse}
                          onChange={setHowToUse}
                        />
                      </div>
                    </div>

                    <div className="row mb-6">
                      <div className="col-lg-12 col-md-12 fv-row">
                        <label className='col-lg-6 col-md-6 col-form-label fw-bold fs-6'>Ingrédients</label>
                        <QuillEditor
                          value={ingredients}
                          onChange={setIngredients}
                        />
                      </div>
                    </div>

                    <div className='row mb-6'>

                      <div className='col-lg-4 col-md-4 fv-row'>
                        <label className='col-lg-6 col-md-6 col-form-label fw-bold fs-6'>Poid (g)</label>
                        <input
                          disabled
                          type='text'
                          className='form-control form-control-lg form-control-solid mb-3 mb-lg-0'
                          placeholder="categoryweight"
                          name='categoryweight'
                          // value={product?.categoryweights[0].title}
                        />
                      </div>

                      <div className='col-lg-4 col-md-4 fv-row'>
                        <label className='col-lg-6 col-md-6 col-form-label fw-bold fs-6'>Categorie</label>
                        <input
                          disabled
                          type='text'
                          className='form-control form-control-lg form-control-solid mb-3 mb-lg-0'
                          placeholder="Categorie"
                          name='Categorie'
                          value={product?.categorie[0].title}
                        />

                      </div>

                      <div className='col-lg-4 col-md-4 fv-row'>
                        <label className='col-lg-6 col-md-6 col-form-label fw-bold fs-6'>Sous Categorie</label>

                        <input
                          disabled
                          type='text'
                          className='form-control form-control-lg form-control-solid mb-3 mb-lg-0'
                          placeholder="Sous Categorie"
                          name='Categorie'
                          value={product?.categorie[1].title}
                        />

                      </div>
                    </div>

                    <div className='col-lg-4 col-md-4 fv-row'>
                      <label className='col-lg-6 col-md-6 col-form-label fw-bold fs-6'>Image</label>

                      <div className="img-card shadow rounded mx-2 mb-5" >
                        <div className="edit-parent d-flex justify-content-between">
                        </div>
                        <div className="h-100 w-100">
                          <img
                            src={`${productImgUrl}/${product?.image}`}
                            className='w-100 details-multi-img rounded'
                            alt=''
                          />
                        </div>
                      </div>
                    </div>

                  </div>

                </form>
              </div>
            </div>

            {
              product?.productImages && product?.productImages.length > 0 ?
                <div className="card mb-5 mb-xl-10">
                  <CardHeader target='sub' label='List Des Images' />
                  <div id='sub' className='collapse show'>

                    <div className='card-body border-top p-9 d-flex justify-content-start flex-wrap'>

                      {
                        product?.productImages.map((item, index) => {
                          return (
                            <div key={item.id}>
                              <div className="img-card shadow rounded mx-2 mb-5" style={{height: 'auto'}}>
                                <div className="edit-parent d-flex justify-content-between">
                                </div>
                                <div className="h-100 w-100">
                                  {
                                    <img
                                      key={item.id}
                                      src={`${PMultiImgUrl}/${item.image}`}
                                      alt={`img-${item.id}`}
                                      className='w-100 img-fluid'
                                      // details-multi-img rounded img-fluid
                                    />
                                  }

                                </div>

                              </div>
                            </div>
                          )
                        }
                        )}

                    </div>
                  </div>
                </div>
                :
                ''
            }
          </>

      }
    </>
  )
}

export default ProductDetails