import {ChangeEvent, useEffect, useState} from 'react'
import {useFormik} from 'formik'
import {apiUrl, processAndAppendImage} from '../../helpers/Helpers'
import {postNotify, frCustomeErrorNotify, errorNotify, slugGenerator} from '@mbs-dev/react-helpers'
import {ProductProps} from '../../helpers/Props'
import {initPack} from '../../helpers/validation/FormikHelper'
import {packSchema} from '../../helpers/validation/YupSchema'
import Select from 'react-select'
import makeAnimated from 'react-select/animated'
import SubmitButton from '../../components/SubmitButton/SubmitButton'
import CardHeader from '../../components/CardHeader'
import useApiRequest from '@mbs-dev/api-request'

const AddPack = () => {
  const {apiRequest} = useApiRequest()
  const [isloading, setIsLoading] = useState(false)
  const [loadingProduct, setLoadingProduct] = useState(false)
  const [status, setStatus] = useState(1)
  const [products, setProducts] = useState<ProductProps[]>([])
  const [selectedProducts, setSelectedProducts] = useState<any[]>([])
  const animatedComponents = makeAnimated()

  // const fetchProductsData = async () => {
  //   try {
  //     const response = await apiRequest({
  //       route: `${apiUrl}/products.json?disponibilite=enstock`,
  //       method: 'GET',
  //     })

  //     if (response.status === 200) {
  //       setLoadingProduct(true)
  //       setProducts(response.data)
  //     }
  //   } catch {
  //     frCustomeErrorNotify()
  //   }
  // }

  // useEffect(() => {
  //   fetchProductsData()
  // }, [])

  // const options = products.map((product: any) => ({
  //   value: product.id,
  //   label: `${product.title} | ${product.sellingPrice} €`,
  // }))

  // const handleChangeSelect = (selectedOptions: any) => {
  //   const selectedValues = selectedOptions.map((option: any) => option.value)
  //   setSelectedProducts(selectedValues)
  // }

  const processAndPostData = async (formData: FormData) => {
    try {
      setIsLoading(true)
      await processAndAppendImage(formik.values.image as unknown as File, formData, 'imageFile')

      const response = await apiRequest({
        route: `${apiUrl}/packs`,
        method: 'POST',
        data: formData,
      })

      if (response.status === 201) {
        postNotify('Pack')
        setIsLoading(false)
      }
    } catch {
      frCustomeErrorNotify()
      setIsLoading(false)
    }
  }

  const formik = useFormik({
    initialValues: initPack,
    validationSchema: packSchema,
    onSubmit: async (values) => {
      setIsLoading(true)
      const formData = new FormData()
      const slug = slugGenerator(values.title)

      // if (selectedProducts.length === 0) {
      //   errorNotify('Ajouter des produis!')
      //   setIsLoading(false)
      //   return
      // }

      // for (let i = 0; i < selectedProducts.length; i++) {
      //   formData.append('packItem[]', selectedProducts[i])
      // }

      // formData.append('itemsQuantity', String(selectedProducts.length))
      formData.append('title', values.title)
      // formData.append('description', values.description)
      // formData.append('sellingPrice', values.sellingPrice)
      // formData.append('status', String(status))
      // formData.append('dateDebut', values.dateDebut)
      // formData.append('dateFin', values.dateFin)

      try {
        const response = await apiRequest({
          route: `${apiUrl}/check-pack-by-slug/${slug}`,
          method: 'GET',
        })

        if (response.status === 200) {
          if (response.data.message === 'Found') {
            errorNotify('Pack déjâ exist')
            setIsLoading(false)
          } else {
            formData.append('slug', slug)
            processAndPostData(formData)
          }
        } else {
          frCustomeErrorNotify()
          setIsLoading(false)
        }
      } catch {
        frCustomeErrorNotify()
        setIsLoading(false)
      }
    },
  })

  const {touched, errors, values, handleChange, handleBlur, handleSubmit} = formik

  return (
    <div className='card mb-5 mb-xl-10'>
      <CardHeader target='pack' label='Ajouter Un Pack' />

      <div id='pack' className='collapse show'>
        <form onSubmit={handleSubmit} noValidate className='form'>
          <div className='card-body border-top p-9'>
            <div className='row mb-6'>
              <div className='col-lg-4 col-md-4 fv-row'>
                <label className='col-lg-6 col-md-6 col-form-label required fw-bold fs-6'>
                  Titre de Pack
                </label>
                <input
                  type='text'
                  name='title'
                  className='form-control form-control-lg form-control-solid mb-3 mb-lg-0'
                  placeholder='Titre de Pack'
                  onBlur={handleBlur}
                  onChange={handleChange}
                  value={values.title}
                />
                {touched.title && errors.title && (
                  <div className='fv-plugins-message-container'>
                    <div className='fv-help-block'>{errors.title}</div>
                  </div>
                )}
              </div>

              {/* <div className='col-lg-4 col-md-4 fv-row'>
                <label className='col-lg-6 col-md-6 col-form-label required fw-bold fs-6'>
                  Prix
                </label>
                <input
                  type='number'
                  name='sellingPrice'
                  className='form-control form-control-lg form-control-solid mb-3 mb-lg-0'
                  placeholder='Prix'
                  onChange={handleChange}
                  onBlur={handleBlur}
                  value={values.sellingPrice}
                />
                {touched.sellingPrice && errors.sellingPrice && (
                  <div className='fv-plugins-message-container'>
                    <div className='fv-help-block'>{errors.sellingPrice}</div>
                  </div>
                )}
              </div> */}
              <div className='col-lg-4 col-md-4 fv-row'>
                <label className='col-lg-6 col-md-6 col-form-label required fw-bold fs-6'>
                  Image
                </label>

                <input
                  type='file'
                  name='image'
                  accept='.png, .jpg, .jpeg, .webp'
                  className='form-control form-control-lg form-control-solid mb-3 mb-lg-0'
                  onChange={(e: ChangeEvent<HTMLInputElement>) => {
                    if (e.target.files && e.target.files[0]) {
                      formik.setFieldValue('image', e.target.files[0])
                    }
                  }}
                />
                {formik.touched.image && formik.errors.image && (
                  <div className='fv-plugins-message-container'>
                    <div className='fv-help-block'>{formik.errors.image}</div>
                  </div>
                )}
              </div>
              {/* <div className='col-lg-4 col-md-4 fv-row'>
                <label className='col-lg-6 col-md-6 col-form-label required fw-bold fs-6'>
                  Statut de pack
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
                    className='form-check-input ms-4 form-check-deactive form-check-disponibilite'
                    checked={status === 0}
                    onChange={() => setStatus(0)}
                    onBlur={handleBlur}
                    value={0}
                  />
                  <label htmlFor='desactive' className='ms-2 col-form-label fs-5 fw-bold'>
                    Desactive
                  </label>
                </div>
              </div> */}
            </div>

            {/* <div className='row mb-6'> */}
            {/* <div className='col-lg-4 col-md-4 fv-row'>
                <label className='col-lg-8 col-md-8 col-form-label required fw-bold fs-6'>
                  Date de debut de pack
                </label>
                <input
                  type='date'
                  name='dateDebut'
                  className='form-control form-control-lg form-control-solid'
                  placeholder='Date de debut de pack'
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
              </div> */}

            {/* <div className='col-lg-4 col-md-4 fv-row'>
                <label className='col-lg-8 col-md-8 col-form-label required fw-bold fs-6'>
                  Date de fin de pack
                </label>
                <input
                  type='date'
                  name='dateFin'
                  className='form-control form-control-lg form-control-solid'
                  placeholder='Date de fin de pack'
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
              </div> */}

            {/* </div> */}

            {/* <div className='row mb-6'>
              <div className='col-lg-6 col-md-6 fv-row'>
                <label className='col-lg-8 col-md-8 col-form-label required fw-bold fs-6'>
                  Liste Des Produits
                </label>

                {loadingProduct ? (
                  <Select
                    closeMenuOnSelect={false}
                    components={animatedComponents}
                    isMulti
                    options={options}
                    onChange={handleChangeSelect}
                  />
                ) : (
                  <span
                    className='indicator-progress fs-4 fw-bold text-primary'
                    style={{display: 'block'}}
                  >
                    Chargement Des Produits...{' '}
                    <span className='spinner-border spinner-border-sm align-middle ms-2'></span>
                  </span>
                )}
              </div>
            </div> */}

            {/* <div className='row mb-6'>
              <div className='col-lg-12 col-md-12 fv-row'>
                <label className='col-lg-6 col-md-6 col-form-label fw-bold fs-6'>Description</label>

                <textarea
                  className='form-control border-1 p-0 ps-3 pt-1 pe-10 resize-none min-h-25px'
                  rows={6}
                  placeholder='description'
                  {...formik.getFieldProps('description')}
                ></textarea>
              </div>
            </div> */}
          </div>

          <div className='card-footer d-flex justify-content-end py-6 px-9'>
            <SubmitButton isLoading={isloading} buttonLabel='Enregistrer les modifications' />
          </div>
        </form>
      </div>
    </div>
  )
}

export default AddPack
