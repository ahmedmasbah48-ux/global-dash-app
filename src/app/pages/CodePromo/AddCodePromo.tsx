import React, {useEffect, useRef, useState} from 'react'
import {useFormik} from 'formik'
import {postNotify, frCustomeErrorNotify, errorNotify} from '@mbs-dev/react-helpers'
import {apiUrl} from '../../helpers/Helpers'
import {initCodePromo} from '../../helpers/validation/FormikHelper'
import {codePromoSchema} from '../../helpers/validation/YupSchema'
import CardHeader from '../../components/CardHeader'
import SubmitButton from '../../components/SubmitButton/SubmitButton'
import useApiRequest from '@mbs-dev/api-request'
import {ProductProps} from '../../helpers/Props'
import {useParams} from 'react-router-dom'
import ReactSelect from '../../components/ReactSelect'

const AddCodePromo = () => {
  const [isProcessing, setIsProcessing] = useState(false)
  const [status, setStatus] = useState(1)
  const [codePromo, setCodePromo] = useState('')
  const {apiRequest} = useApiRequest()
  const [isloading, setIsLoading] = useState(false)
  const [isLoadingProduct, setIsLoadingProduct] = useState(false)
  const [products, setProducts] = useState<ProductProps[]>([])
  const [selectedProduct, setSelectedProduct] = useState<any>()
  const {id} = useParams()

  // ---------- Get Products Start
  const fetchProductsData = async () => {
    try {
      setIsLoadingProduct(true)
      const response = await apiRequest({
        route: `${apiUrl}/products-all`,
        method: 'GET',
      })

      if (response.status === 200) {
        setProducts(response.data)
        setIsLoadingProduct(false)
      }
    } catch {
      frCustomeErrorNotify()
    }
  }

  useEffect(() => {
    fetchProductsData()
  }, [])

  const options = products.map((product: any) => ({
    value: product.id,
    label: `${product.title}`,
  }))

  const handleChangeSelect = (selectedOption: any) => {
    const selectedValue = selectedOption ? selectedOption.value : null
    setSelectedProduct(selectedValue)
  }
  // ---------- Get Products End

  const formik = useFormik({
    initialValues: initCodePromo,
    validationSchema: codePromoSchema,
    onSubmit: async (values) => {
      const formData = new FormData()
      setIsLoading(true)

      if (!id && selectedProduct === undefined) {
        errorNotify('Selectionner un produit!')
        setIsLoading(false)
        return
      }

      // ------- Start Images Proccesing
      setIsProcessing(true)

      formData.append('label', values.label)
      formData.append('purchasePriceHT', values.purchasePriceHT)
      formData.append('purchasePriceTTC', values.purchasePriceTTC)
      formData.append('sellingPrice', values.sellingPrice)
      formData.append('product', selectedProduct)

      try {
        const response = await apiRequest({
          route: `${apiUrl}/variants`,
          method: 'POST',
          data: formData,
        })

        if (response.status === 201) {
          postNotify('Variant')
          setIsLoading(false)
        }

        setIsLoading(false)
      } catch {
        frCustomeErrorNotify()
        setIsLoading(false)
      }
    },
  })

  const {touched, errors, values, handleChange, handleBlur, handleSubmit} = formik

  return (
    <div className='card mb-5 mb-xl-10'>
      <CardHeader target='code-promo' label='Ajouter Un Variant' />

      <div id='code-promo' className='collapse show'>
        <form onSubmit={handleSubmit} noValidate className='form'>
          <div className='card-body border-top p-9'>
            <div className='row mb-6'>
              <div className='col-lg-6 col-md-6 fv-row'>
                <label className='col-lg-6 col-md-6 col-form-label required fw-bold fs-6'>
                  Label
                </label>
                <input
                  type='text'
                  className='form-control form-control-lg form-control-solid mb-3 mb-lg-0'
                  placeholder='30g'
                  {...formik.getFieldProps('label')}
                />
                {formik.touched.label && formik.errors.label && (
                  <div className='fv-plugins-message-container'>
                    <div className='fv-help-block'>{formik.errors.label}</div>
                  </div>
                )}
              </div>

              <div className='row mb-6'>
                <div className='col-lg-3 col-md-6 fv-row'>
                  <label className='col-lg-10 col-md-10 col-form-label required fw-bold fs-6'>
                    Prix d'achat TTC
                  </label>
                  <input
                    type='text'
                    className='form-control form-control-lg form-control-solid mb-3 mb-lg-0'
                    placeholder={`Prix d'achat TTC`}
                    {...formik.getFieldProps('purchasePriceTTC')}
                  />
                  {formik.touched.purchasePriceTTC && formik.errors.purchasePriceTTC && (
                    <div className='fv-plugins-message-container'>
                      <div className='fv-help-block'>{formik.errors.purchasePriceTTC}</div>
                    </div>
                  )}
                </div>
                <div className='col-lg-3 col-md-6 fv-row'>
                  <label className='col-lg-6 col-md-6 col-form-label fw-bold fs-6'>
                    Prix d'achat HT
                  </label>
                  <input
                    type='text'
                    className='form-control form-control-lg form-control-solid mb-3 mb-lg-0'
                    placeholder="Prix d'achat HT"
                    name='purchasePriceHT'
                    onChange={formik.handleChange}
                    onBlur={formik.handleBlur}
                    value={formik.values.purchasePriceHT}
                  />
                  {formik.touched.purchasePriceHT && formik.errors.purchasePriceHT && (
                    <div className='fv-plugins-message-container'>
                      <div className='fv-help-block'>{formik.errors.purchasePriceHT}</div>
                    </div>
                  )}
                </div>
                <div className='col-lg-3 col-md-6 fv-row'>
                  <label className='col-lg-10 col-md-10 col-form-label  fw-bold fs-6'>
                    Prix de Kg
                  </label>
                  <input
                    type='text'
                    className='form-control form-control-lg form-control-solid mb-3 mb-lg-0'
                    placeholder='Prix de Kg'
                    {...formik.getFieldProps('sellingPrice')}
                  />
                  {formik.touched.sellingPrice && formik.errors.sellingPrice && (
                    <div className='fv-plugins-message-container'>
                      <div className='fv-help-block'>{formik.errors.sellingPrice}</div>
                    </div>
                  )}
                </div>
              </div>
              <div className='row mb-6'>
                {id ? null : (
                  <div className='col-lg-6 col-md-6 fv-row'>
                    <label className='col-lg-6 col-md-6 col-form-label required fw-bold fs-6'>
                      Produit
                    </label>
                    {!isLoadingProduct ? (
                      <ReactSelect options={options} onChange={handleChangeSelect} />
                    ) : (
                      <span
                        className='indicator-progress fs-4 fw-bold text-primary'
                        style={{display: 'block'}}
                      >
                        Loading Products...{' '}
                        <span className='spinner-border spinner-border-sm align-middle ms-2'></span>
                      </span>
                    )}
                  </div>
                )}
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

export default AddCodePromo
