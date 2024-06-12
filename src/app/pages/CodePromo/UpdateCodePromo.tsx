import React, {useState, useEffect} from 'react'
import {useFormik} from 'formik'
import {useParams} from 'react-router-dom'
import {apiUrl} from '../../helpers/Helpers'
import {codePromoSchema} from '../../helpers/validation/YupSchema'
import {initCodePromo} from '../../helpers/validation/FormikHelper'
import {updateNotify, frCustomeErrorNotify, formatDate} from '@mbs-dev/react-helpers'
import CardHeader from '../../components/CardHeader'
import SubmitButton from '../../components/SubmitButton/SubmitButton'
import useApiRequest from '@mbs-dev/api-request'
import {CodePromoProps, DefaultOptionProps, ProductProps} from '../../helpers/Props'
import makeAnimated from 'react-select/animated'
import {AxiosRequestHeaders} from 'axios'
import LoadingScreen from '../../components/Loading/LoadingScreen'
import Select from 'react-select'

const UpdateCodePromo = () => {
  const [variants, setVariants] = useState<CodePromoProps>()
  const [isLoading, setIsLoading] = useState(false)
  const [isLoadingProduct, setIsLoadingProduct] = useState(false)
  const [isLoadingVariant, setIsLoadingVariant] = useState(false)
  const [isProcessing, setIsProcessing] = useState(false)
  const [status, setStatus] = useState(1)
  const {apiRequest} = useApiRequest()
  const {id} = useParams()

  // Product Select
  const [products, setProducts] = useState<ProductProps[]>([])
  const [defaultOption, setDefaultOption] = useState<DefaultOptionProps>()
  const [selectedProduct, setSelectedProduct] = useState<any>() // Updated type
  const [isChange, setIsChange] = useState(false)
  const animatedComponents = makeAnimated()

  // Fetch Products
  const fetchProductsData = async () => {
    try {
      setIsLoadingProduct(true)
      const response = await apiRequest({
        route: `${apiUrl}/products-all`,
        method: 'GET',
      })

      if (response.status === 200) {
        setProducts(response.data)
      }
    } catch {
      frCustomeErrorNotify()
    } finally {
      setIsLoadingProduct(false)
    }
  }

  useEffect(() => {
    fetchProductsData()
  }, [])

  // ---------- Start Fetch Variant
  const fetchVariantData = async () => {
    try {
      setIsLoadingVariant(true)
      const response = await apiRequest({
        route: `${apiUrl}/variants/${id}.json`,
        method: 'GET',
        headers: {'Content-Type': 'application/json'} as AxiosRequestHeaders,
      })

      if (response.status === 200) {
        formik.setValues({
          label: response.data.label,
          sellingPrice: response.data.sellingPrice,
          purchasePriceHT: response.data.purchasePriceHT,
          purchasePriceTTC: response.data.purchasePriceTTC,
        })

        setVariants(response.data)
        const product = response.data.product
        const item = {
          value: `api/products/${product.id}`,
          label: `${product.title}`,
        }

        setDefaultOption(item)
        setIsLoadingVariant(false)
      } else {
        setIsLoadingVariant(false)
      }
    } catch {
      frCustomeErrorNotify()
      setIsLoadingVariant(false)
    }
  }

  useEffect(() => {
    fetchVariantData()
  }, [])
  // ---------- End Fetch Variant

  const options = products.map((product) => ({
    value: product.id.toString(), // Convert the id to string
    label: `${product.title}`,
  }))

  const handleChangeSelect = (selectedOption: any) => {
    const selectedValue = selectedOption ? selectedOption.value : null
    setSelectedProduct(selectedValue)
    setIsChange(true)
  }

  const formik = useFormik({
    initialValues: initCodePromo,
    validationSchema: codePromoSchema,
    onSubmit: async (values) => {
      const formData = new FormData()
      setIsLoading(true)

      if (isChange) {
        formData.append('product', selectedProduct)
      }

      formData.append('label', values.label)
      formData.append('sellingPrice', values.sellingPrice ? values.sellingPrice : '')
      formData.append('purchasePriceHT', values.purchasePriceHT)
      formData.append('purchasePriceTTC', values.purchasePriceTTC ? values.purchasePriceTTC : '')

      try {
        const response = await apiRequest({
          route: `${apiUrl}/update-variant/${id}`,
          method: 'POST',
          data: formData,
        })

        if (response.status === 200) {
          updateNotify('Variant')
          fetchVariantData()
          setIsLoading(false)
          setIsProcessing(false)
        }
      } catch {
        frCustomeErrorNotify()
      } finally {
        setIsLoading(false)
      }
    },
  })

  const {touched, errors, values, handleChange, handleBlur, handleSubmit, setValues} = formik

  return (
    <>
      {isLoadingVariant || isLoadingProduct ? (
        <LoadingScreen />
      ) : (
        <>
          <div className='card mb-5 mb-xl-10'>
            <CardHeader target='code-promo' label='Modifier Variant' />
            <div id='code-promo' className='collapse show'>
              <form onSubmit={formik.handleSubmit} noValidate className='form'>
                {' '}
                {/* Changed here */}
                <div className='card-body border-top p-9'>
                  <div className='row mb-6'>
                    <div className='col-lg-3 col-md-4 fv-row'>
                      <label className='col-lg-6 col-md-6 col-form-label required fw-bold fs-6'>
                        Label
                      </label>
                      <input
                        type='text'
                        className='form-control form-control-lg form-control-solid mb-3 mb-lg-0'
                        placeholder='30g'
                        name='label'
                        onChange={formik.handleChange}
                        onBlur={formik.handleBlur}
                        value={formik.values.label}
                      />
                      {formik.touched.label && formik.errors.label && (
                        <div className='fv-plugins-message-container'>
                          <div className='fv-help-block'>{formik.errors.label}</div>
                        </div>
                      )}
                    </div>

                    <div className='row mb-6'>
                    <div className='col-lg-3 col-md-6 fv-row'>
                        <label className='col-lg-6 col-md-6 col-form-label fw-bold fs-6'>
                          Prix d'achat TTC
                        </label>
                        <input
                          type='text'
                          className='form-control form-control-lg form-control-solid mb-3 mb-lg-0'
                          placeholder="Prix d'achat TTC"
                          name='purchasePriceTTC'
                          onChange={formik.handleChange}
                          onBlur={formik.handleBlur}
                          value={formik.values.purchasePriceTTC}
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
                        <label className='col-lg-6 col-md-6 col-form-label required fw-bold fs-6'>
                          Prix de Kg
                        </label>
                        <input
                          type='text'
                          className='form-control form-control-lg form-control-solid mb-3 mb-lg-0'
                          placeholder='Prix de kg'
                          name='sellingPrice'
                          onChange={formik.handleChange}
                          onBlur={formik.handleBlur}
                          value={formik.values.sellingPrice}
                        />
                        {formik.touched.sellingPrice && formik.errors.sellingPrice && (
                          <div className='fv-plugins-message-container'>
                            <div className='fv-help-block'>{formik.errors.sellingPrice}</div>
                          </div>
                        )}
                      </div>
                    </div>

                    <div className='row mb-6'>
                      <div className='col-lg-6 col-md-6 fv-row'>
                        <label className='col-lg-8 col-md-8 col-form-label fw-bold fs-6'>
                          Produit
                        </label>
                        {isLoadingProduct ? (
                          <span
                            className='indicator-progress fs-4 fw-bold text-primary'
                            style={{display: 'block'}}
                          >
                            Chargement Des Produits...{' '}
                            <span className='spinner-border spinner-border-sm align-middle ms-2'></span>
                          </span>
                        ) : (
                          <Select
                            closeMenuOnSelect
                            components={animatedComponents}
                            isMulti={false}
                            defaultValue={defaultOption}
                            options={options}
                            onChange={handleChangeSelect}
                          />
                        )}
                      </div>
                    </div>
                  </div>
                  <div className='card-footer d-flex justify-content-end py-6 px-9'>
                    <SubmitButton
                      isLoading={isLoading}
                      buttonLabel='Enregistrer les modifications'
                    />
                  </div>
                </div>
              </form>
            </div>
          </div>
        </>
      )}
    </>
  )
}

export default UpdateCodePromo
