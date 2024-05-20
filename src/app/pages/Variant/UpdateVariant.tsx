import {ChangeEvent, useEffect, useRef, useState} from 'react'
import {useFormik} from 'formik'
import {useParams} from 'react-router-dom'
import {AxiosRequestHeaders} from 'axios'
import Select from 'react-select'
import makeAnimated from 'react-select/animated'

import {
  VMultiImgUrl,
  apiUrl,
  variantIconUrl,
  variantImgUrl,
  processAndAppendImage,
} from '../../helpers/Helpers'
import {DefaultOptionProps, ProductProps, VariantProps} from '../../helpers/Props'
import {
  deleteNotify,
  frCustomeErrorNotify,
  updateNotify,
  errorNotify,
  decodeHtmlTags,
  encodeHtmlTags,
  slugGenerator,
} from '@mbs-dev/react-helpers'
import {VariantSchema} from '../../helpers/validation/YupSchema'
import {initVariant} from '../../helpers/validation/FormikHelper'
import useApiRequest from '@mbs-dev/api-request'

import SubmitButton from '../../components/SubmitButton/SubmitButton'
import CardHeader from '../../components/CardHeader'
import LoadingScreen from '../../components/Loading/LoadingScreen'
import QuillEditor from '@mbs-dev/quill-editor'

const UpdateVariant: React.FC = () => {
  // Global
  const {apiRequest} = useApiRequest()
  const {id} = useParams()
  const [variants, setVariants] = useState<VariantProps>()
  const [disponibiliteState, setDisponibiliteState] = useState(1)
  const [description, setDescription] = useState('')
  const [supdescription, setSupdescription] = useState('')
  const [composition, setComposition] = useState('')
  const [conseil, setConseil] = useState('')

  // Image State
  const [imageLoadingState, setImageLoadingState] = useState<Record<number, boolean>>({})
  const [newImageFile, setNewImageFile] = useState<File | null>(null)
  const [newIconFile, setNewIconFile] = useState<File | null>(null)
  const [newMultiImage, setNewMultiImage] = useState<File | null>(null)
  const [files, setFiles] = useState<File[]>([])
  const [multiImages, setMultiImages] = useState<File[]>([])
  const [imageProcessingProgress, setImageProcessingProgress] = useState(0)
  const newMultiImageInputRef = useRef<HTMLInputElement>(null)
  const newImageInputRef = useRef<HTMLInputElement>(null)
  const newIconInputRef = useRef<HTMLInputElement>(null)
  const [isNewImageFile, setIsNewImageFile] = useState(false)

  // Loading State
  const [isLoading, setIsLoading] = useState(false)
  const [isLoadingProduct, setIsLoadingProduct] = useState(false)
  const [isLoadingVariant, setIsLoadingVariant] = useState(false)
  const [isProcessing, setIsProcessing] = useState(false)

  // Product Select
  const [products, setProducts] = useState<ProductProps[]>([])
  const [defaultOption, setDefaultOption] = useState<DefaultOptionProps>()
  const [selectedProduct, setSelectedProduct] = useState<any>()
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

  // Fetch Variant
  const fetchVariantData = async () => {
    try {
      setIsLoadingVariant(true)
      const response = await apiRequest({
        route: `${apiUrl}/translates/${id}.json`,
        method: 'GET',
        headers: {'Content-Type': 'application/json'} as AxiosRequestHeaders,
      })

      if (response.status === 200) {
        const data = response.data
        formik.setValues({
          label: data.label,
          title: data.title,
          supdescription: data.supdescription,
          description: data.description,
          composition: data.composition,
          conseil: data.conseil,
        })

        setVariants(data)
        setDisponibiliteState(data.disponibilite === 'rupture' ? 0 : 1)

        const product = data.product
        setDefaultOption({
          value: `api/products/${product.id}`,
          label: product.title,
        })

        setDescription(data.description ? decodeHtmlTags(data.description) : '')
        setConseil(data.conseil ? decodeHtmlTags(data.conseil) : '')
        setComposition(data.composition ? decodeHtmlTags(data.composition) : '')
      }
    } catch {
      errorNotify('Error fetching variant data')
    } finally {
      setIsLoadingVariant(false)
    }
  }

  useEffect(() => {
    fetchVariantData()
  }, [])

  const options = products.map((product) => ({
    value: product.id.toString(), // Convert the id to string
    label: product.title,
  }))

  const handleChangeSelect = (selectedOption: any) => {
    const selectedValue = selectedOption ? selectedOption.value : null
    setSelectedProduct(selectedValue)
    setIsChange(true)
  }

  const formik = useFormik({
    initialValues: initVariant,
    validationSchema: VariantSchema,
    onSubmit: async (values) => {
      const formData = new FormData()
      setIsLoading(true)

      if (isChange) {
        formData.append('product', selectedProduct)
      }

      // Images Processing
      if (files.length > 0) {
        setIsProcessing(true)
        const totalTasks = files.length
        let completedTasks = 0

        const imagePromises = files.map(async (file) => {
          const fieldName = 'variantImages[]'
          await processAndAppendImage(file, formData, fieldName)
          completedTasks++
          const newProgressWidth = (completedTasks / totalTasks) * 90 + 10
          setImageProcessingProgress(newProgressWidth)
        })

        await Promise.all(imagePromises)
      } else {
        setImageProcessingProgress(100)
      }

      const disponibilite = disponibiliteState === 1 ? 'enstock' : 'rupture'
      const slug = slugGenerator(values.label)

      formData.append('title', values.title)
      formData.append('label', values.label)
      formData.append('supdescription', encodeHtmlTags(supdescription))
      formData.append('description', encodeHtmlTags(description))
      formData.append('composition', encodeHtmlTags(composition))
      formData.append('conseil', encodeHtmlTags(conseil))

      try {
        const response = await apiRequest({
          route: `${apiUrl}/update-translate/${id}`,
          method: 'POST',
          data: formData,
        })

        if (response.status === 200) {
          updateNotify('Translate')
          fetchVariantData()
          setNewImageFile(null)
          setImageProcessingProgress(0)
          setFiles([])
          setIsProcessing(false)
        }
      } catch {
        frCustomeErrorNotify()
      } finally {
        setIsLoading(false)
      }
    },
  })

  return (
    <>
      {isLoadingVariant ? (
        <LoadingScreen />
      ) : (
        <div className='card mb-5 mb-xl-10'>
          <CardHeader target='variant' label='Modifier Une Variante' />
          <div id='variant' className='collapse show'>
            <form onSubmit={formik.handleSubmit} noValidate className='form'>
              <div className='card-body border-top p-9'>
                <div className='row mb-6'>
                  <div className='col-lg-3 col-md-4 fv-row'>
                    <label className='col-lg-6 col-md-6 col-form-label required fw-bold fs-6'>
                      Name Product
                    </label>
                    <input
                      type='text'
                      className='form-control form-control-lg form-control-solid mb-3 mb-lg-0'
                      placeholder='title'
                      name='title'
                      onChange={formik.handleChange}
                      onBlur={formik.handleBlur}
                      value={formik.values.title}
                    />
                    {formik.touched.title && formik.errors.title && (
                      <div className='fv-plugins-message-container'>
                        <div className='fv-help-block'>{formik.errors.title}</div>
                      </div>
                    )}
                  </div>
                  <div className='col-lg-3 col-md-4 fv-row'>
                    <label className='col-lg-6 col-md-6 col-form-label required fw-bold fs-6'>
                      Label
                    </label>
                    <input
                      type='text'
                      className='form-control form-control-lg form-control-solid mb-3 mb-lg-0'
                      placeholder='Label'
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
                  <div className='col-lg-3 col-md-3 fv-row'>
                    <label className='col-lg-6 col-md-6 col-form-label fw-bold fs-6'>
                      The product sub-description
                    </label>
                    <textarea
                      className='form-control form-control-lg form-control-solid mb-3 mb-lg-0'
                      placeholder='The product sub-description'
                      name='supdescription'
                      onChange={formik.handleChange}
                      onBlur={formik.handleBlur}
                      value={formik.values.supdescription}
                    />
                    {formik.touched.supdescription && formik.errors.supdescription && (
                      <div className='fv-plugins-message-container'>
                        <div className='fv-help-block'>{formik.errors.supdescription}</div>
                      </div>
                    )}
                  </div>
                </div>
                <div className='row mb-6'>
                  <div className='col-lg-12 col-md-12 fv-row'>
                    <label className='col-lg-6 col-md-6 col-form-label fw-bold fs-6'>
                      Description
                    </label>
                    <QuillEditor value={description} onChange={setDescription} />
                  </div>
                </div>
                <div className='row mb-6'>
                  <div className='col-lg-12 col-md-12 fv-row'>
                    <label className='col-lg-6 col-md-6 col-form-label fw-bold fs-6'>
                      Usage tips
                    </label>
                    <QuillEditor value={conseil} onChange={setConseil} />
                  </div>
                </div>
                <div className='row mb-6'>
                  <div className='col-lg-12 col-md-12 fv-row'>
                    <label className='col-lg-6 col-md-6 col-form-label fw-bold fs-6'>
                      Compositions
                    </label>
                    <QuillEditor value={composition} onChange={setComposition} />
                  </div>
                </div>
                <div className='row mb-6'>
                  <div className='col-lg-6 col-md-6 fv-row'>
                    <label className='col-lg-8 col-md-8 col-form-label fw-bold fs-6'>Produit</label>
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
                <div className='card-footer d-flex justify-content-end py-6 px-9'>
                  <SubmitButton isLoading={isLoading} buttonLabel='Enregistrer les modifications' />
                </div>
              </div>
            </form>
          </div>
        </div>
      )}
    </>
  )
}

export default UpdateVariant
