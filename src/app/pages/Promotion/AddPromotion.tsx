import { useEffect, useState } from 'react'
import { useFormik } from 'formik'
import { postNotify, frCustomeErrorNotify } from '@mbs-dev/react-helpers'
import { promotionSchema } from '../../helpers/validation/YupSchema'
import { apiUrl } from '../../helpers/Helpers'
import { ProductProps } from '../../helpers/Props'
import Select from 'react-select'
import makeAnimated from 'react-select/animated'
import SubmitButton from '../../components/SubmitButton/SubmitButton'
import useApiRequest from '@mbs-dev/api-request'
import CardHeader from '../../components/CardHeader'
import { initPromotion } from '../../helpers/validation/FormikHelper'

const AddPromotion = () => {

  const [isloading, setIsLoading] = useState(false)
  const [loadingProduct, setLoadingProduct] = useState(false)
  const [status, setStatus] = useState(1)
  const { apiRequest } = useApiRequest()
  const [products, setProducts] = useState<ProductProps[]>([])
  const [selectedProducts, setSelectedProducts] = useState<any[]>([])
  const animatedComponents = makeAnimated()

  const fetchProductsData = async () => {
    try {
      const response = await apiRequest({
        route: `${apiUrl}/products-by-price`,
        method: 'GET',
      })

      if (response.status === 200) {
        setLoadingProduct(true)
        setProducts(response.data.products)
      }
    } catch {
      frCustomeErrorNotify()
    }
  }

  useEffect(() => {
    fetchProductsData()
  }, [])


  const options = products.map((product: any) => ({
    value: `api/products/${product.id}`,
    label: `${product.title} | ${product.sellingPrice} DH`,
  }))

  const handleChangeSelect = (selectedOptions: any) => {
    const selectedValues = selectedOptions.map((option: any) => (option.value))
    setSelectedProducts(selectedValues)
  }

  const formik = useFormik({
    initialValues: initPromotion,
    validationSchema: promotionSchema,
    onSubmit: async (values) => {
      setIsLoading(true)
      const data = { ...values, status: status, product: selectedProducts }

      try {
        const response = await apiRequest({
          route: `${apiUrl}/promotions`,
          method: 'POST',
          data: data
        })

        if (response.status === 201) {
          postNotify('Promotion')
          setSelectedProducts([])
          setIsLoading(false)
        }

      } catch {
        frCustomeErrorNotify()
        setIsLoading(false)
      }
    },
  })

  const {
    touched,
    errors,
    values,
    handleChange,
    handleBlur,
    handleSubmit,
  } = formik


  return (
    <div className='card mb-5 mb-xl-10'>
      <CardHeader target='promotion' label='Ajouter Un Promotion' />

      <div id='promotion' className='collapse show'>
        <form onSubmit={handleSubmit} noValidate className='form'>
          <div className='card-body border-top p-9'>
            <div className='row mb-6'>

              <div className='col-lg-4 col-md-4 fv-row'>
                <label className='col-lg-6 col-md-6 col-form-label required fw-bold fs-6'>
                  Remise
                </label>
                <input
                  type='number'
                  min={1}
                  max={100}
                  name='discount'
                  className='form-control form-control-lg form-control-solid mb-3 mb-lg-0'
                  placeholder='Remise'
                  onChange={handleChange}
                  onBlur={handleBlur}
                  value={values.discount}
                />
                {touched.discount && errors.discount && (
                  <div className='fv-plugins-message-container'>
                    <div className='fv-help-block'>{errors.discount}</div>
                  </div>
                )}
              </div>

              <div className='col-lg-4 col-md-4 fv-row'>
                <label className='col-lg-6 col-md-6 col-form-label required fw-bold fs-6'>
                  Statut de promotion
                </label>
                <div className='form-check form-check-custom form-check-solid form-check-info'>
                  <input
                    type='radio'
                    name='status'
                    id='active'
                    className='form-check-input form-check-disponibilite'
                    checked={status === 1}
                    onChange={() => setStatus(1)}
                    onBlur={handleBlur}
                    value={1}
                  />
                  <label htmlFor='active' className='ms-2 col-form-label fs-5 fw-bold'>
                    Active
                  </label>

                  <input
                    type='radio'
                    name='status'
                    id='desactive'
                    className='form-check-input form-check-deactive form-check-disponibilite ms-4'
                    checked={status === 0}
                    onChange={() => setStatus(0)}
                    onBlur={handleBlur}
                    value={0}
                  />
                  <label htmlFor='desactive' className='ms-2 col-form-label fs-5 fw-bold'>
                    Desactive
                  </label>

                </div>
              </div>

            </div>

            <div className='row mb-6'>
              <div className='col-lg-4 col-md-4 fv-row'>
                <label className='col-lg-8 col-md-8 col-form-label required fw-bold fs-6'>
                  Date de debut de promotion
                </label>
                <input
                  type='date'
                  name='dateDebut'
                  className='form-control form-control-lg form-control-solid'
                  placeholder='Date de debut de promotion'
                  min={new Date().toISOString().split('T')[0]}
                  onChange={handleChange}
                  onBlur={handleBlur}
                  value={values.dateDebut}
                />
                {touched.dateDebut && errors.dateDebut && (
                  <div className='fv-plugins-message-container'>
                    <div className='fv-help-block'>{errors.dateDebut}</div>
                  </div>
                )}
              </div>

              <div className='col-lg-4 col-md-4 fv-row'>
                <label className='col-lg-8 col-md-8 col-form-label required fw-bold fs-6'>
                  Date de fin de promotion
                </label>
                <input
                  type='date'
                  name='dateFin'
                  className='form-control form-control-lg form-control-solid'
                  placeholder='Date de fin de promotion'
                  min={values.dateDebut}
                  onChange={handleChange}
                  onBlur={handleBlur}
                  value={values.dateFin}
                  disabled={!values.dateDebut}

                />
                {touched.dateFin && errors.dateFin && (
                  <div className='fv-plugins-message-container'>
                    <div className='fv-help-block'>{errors.dateFin}</div>
                  </div>
                )}
              </div>

            </div>

            <div className="row mb-6">

              <div className='col-lg-8 col-md-8 fv-row'>
                <label className='col-lg-8 col-md-8 col-form-label required fw-bold fs-6'>
                  Produits
                </label>

                {
                  loadingProduct ?
                    <Select
                      closeMenuOnSelect={false}
                      components={animatedComponents}
                      isMulti
                      options={options}
                      onChange={handleChangeSelect}
                    />
                    :
                    <span className='indicator-progress fs-4 fw-bold text-primary' style={{ display: 'block' }}>
                      Chargement Des Produits...{' '}
                      <span className='spinner-border spinner-border-sm align-middle ms-2'></span>
                    </span>
                }

              </div>
            </div>
          </div>

          <div className='card-footer d-flex justify-content-end py-6 px-9'>
            <SubmitButton isLoading={isloading} buttonLabel='Enregistrer les modifications' />
          </div>
        </form>
      </div>
    </div>
  )
}

export default AddPromotion