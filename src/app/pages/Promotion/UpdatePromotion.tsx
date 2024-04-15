import { useCallback, useEffect, useState } from 'react'
import { useFormik } from 'formik'
import { useParams } from 'react-router-dom'
import { apiUrl } from '../../helpers/Helpers'
import { updateNotify, frCustomeErrorNotify, formatDate } from '@mbs-dev/react-helpers'
import { ProductProps } from '../../helpers/Props'
import { initPromotion } from '../../helpers/validation/FormikHelper'
import { promotionSchema } from '../../helpers/validation/YupSchema'
import Select from 'react-select'
import makeAnimated from 'react-select/animated'
import SubmitButton from '../../components/SubmitButton/SubmitButton'
import useApiRequest from '@mbs-dev/api-request'
import CardHeader from '../../components/CardHeader'

const UpdatePromotion = () => {
  const [isloading, setIsLoading] = useState(false)
  const [isloadingProducts, setIsLoadingProducts] = useState(false)
  const [status, setStatus] = useState(1)
  const { apiRequest } = useApiRequest()
  const { id } = useParams()
  const animatedComponents = makeAnimated()
  const [products, setProducts] = useState<ProductProps[]>([])
  const [defaultOptions, setDefaultOptions] = useState<any[]>([])
  const [selectedProducts, setSelectedProducts] = useState<any[]>([])
  const [isChange, setIsChange] = useState(false)

  const formik = useFormik({
    initialValues: initPromotion,
    validationSchema: promotionSchema,
    onSubmit: async (values, { resetForm }) => {
      setIsLoading(true)
      let data
      if (isChange) {
        data = { ...values, status: status, product: selectedProducts }
      }
      else {
        data = { ...values, status: status }
      }

      try {
        const response = await apiRequest({
          route: `${apiUrl}/promotions/${id}`,
          method: 'PUT',
          headers: {
            "Content-Type": "application/json"
          },
          data: data
        })

        if (response.status === 200) {
          updateNotify('Promotion')
          setIsLoading(false)
          fetchPromotionData()
        }
      } catch {
        frCustomeErrorNotify()
        setIsLoading(false)
      }

      resetForm()

    },
  })

  const {
    touched,
    errors,
    values,
    handleChange,
    handleBlur,
    handleSubmit,
    setValues
  } = formik

  const fetchPromotionData = useCallback(async () => {
    try {
      setIsLoadingProducts(true)

      const response = await apiRequest({
        route: `${apiUrl}/promotions/${id}.json`,
        method: 'GET',
      })

      if (response.status === 200) {
        await setValues({
          discount: response.data.discount,
          dateDebut: formatDate(response.data.dateDebut, undefined, true),
          dateFin: formatDate(response.data.dateFin, undefined, true),
        })

        setStatus(response.data.status)

        const promotionItems = response.data.product.map((product: any) => ({
          value: `api/products/${product.id}`,
          label: `${product.title} | ${product.sellingPrice} DH`,
        }))

        setDefaultOptions(promotionItems)
        setIsLoadingProducts(false)

      } else {
        frCustomeErrorNotify()
      }

    } catch {
      frCustomeErrorNotify()
    }
  }, [id, setValues])



  const fetchProductsData = async () => {
    try {
      const response = await apiRequest({
        route: `${apiUrl}/products-by-price`,
        method: 'GET',
      })

      if (response.status === 200) {
        setProducts(response.data.products)
      }
    } catch {
      frCustomeErrorNotify()
      setIsLoadingProducts(false)
    }
  }


  useEffect(() => {
    fetchProductsData()
    fetchPromotionData()
  }, [])


  const options = products.map((product: any) => ({
    value: `api/products/${product.id}`,
    label: `${product.title} | ${product.sellingPrice} DH`,
  }))

  const handleChangeSelect = (selectedOptions: any) => {
    const selectedValues = selectedOptions.map((option: any) => (option.value))
    setSelectedProducts(selectedValues)
    setIsChange(true)
  }

  return (
    <div className='card mb-5 mb-xl-10'>
      <CardHeader target='promotion' label='Modifier Promotion' />

      <div id='promotion' className='collapse show'>
        <form onSubmit={handleSubmit} noValidate className='form'>
          <div className='card-body border-top p-9'>
            <div className='row mb-6'>

              <div className='col-lg-4 col-md-4 fv-row'>
                <label className='col-lg-6 col-md-6 col-form-label fw-bold fs-6'>
                  Remise
                </label>
                <input
                  type='number'
                  name='discount'
                  className='form-control form-control-lg form-control-solid mb-3 mb-lg-0'
                  placeholder='Remise discount'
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
                <label className='col-lg-6 col-md-6 col-form-label fw-bold fs-6'>
                  Remise status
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
                <label className='col-lg-8 col-md-8 col-form-label fw-bold fs-6'>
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
                <label className='col-lg-8 col-md-8 col-form-label fw-bold fs-6'>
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
                <label className='col-lg-8 col-md-8 col-form-label fw-bold fs-6'>
                  Produits
                </label>

                {
                  isloadingProducts
                    ?
                    <span className='indicator-progress fs-4 fw-bold text-primary' style={{ display: 'block' }}>
                      Chargement Des Produits...{' '}
                      <span className='spinner-border spinner-border-sm align-middle ms-2'></span>
                    </span>
                    :
                    <Select
                      closeMenuOnSelect={false}
                      components={animatedComponents}
                      isMulti
                      defaultValue={defaultOptions}
                      options={options}
                      onChange={handleChangeSelect}
                    />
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

export default UpdatePromotion