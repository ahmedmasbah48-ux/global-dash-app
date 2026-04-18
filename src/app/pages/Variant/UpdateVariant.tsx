import {ChangeEvent, useEffect, useRef, useState, useMemo} from 'react'
import {useFormik} from 'formik'
import {useParams} from 'react-router-dom'
import {AxiosRequestHeaders} from 'axios'
import Select from 'react-select'
import makeAnimated from 'react-select/animated'
import ReactEditor, {config} from '@mbs-dev/react-editor'

import {
  VMultiImgUrl,
  apiUrl,
  variantIconUrl,
  variantImgUrl,
  processAndAppendImage,
} from '../../helpers/Helpers'
import {DefaultOptionProps, ProductProps, VariantProps, LanguageProps} from '../../helpers/Props'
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
  const [isLoadingLangage, setIsLoadingLangage] = useState(false)
  const [isProcessing, setIsProcessing] = useState(false)

  // Product Select
  const [products, setProducts] = useState<ProductProps[]>([])
  const [defaultOption, setDefaultOption] = useState<DefaultOptionProps>()
  const [selectedProduct, setSelectedProduct] = useState<any>()
  const [isChange, setIsChange] = useState(false)
  const animatedComponents = makeAnimated()

  const [langages, setLangages] = useState<LanguageProps[]>([])
  const [defaultOptio, setDefaultOptio] = useState<DefaultOptionProps>()
  const [selectedLangage, setSelectedLangage] = useState<any>()
  const [isChang, setIsChang] = useState(false)
  const animatedComponent = makeAnimated()
  const editorConfig = useMemo(() => config(false), [])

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

  const fetchLangageData = async () => {
    try {
      setIsLoadingLangage(true)
      const response = await apiRequest({
        route: `${apiUrl}/languages`,
        method: 'GET',
      })

      if (response.status === 200) {
        setLangages(response.data)
        setIsLoadingLangage(false)
      }
    } catch {
      frCustomeErrorNotify()
    }
  }

  useEffect(() => {
    fetchLangageData()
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
          title: data.title,
          subtitle: data.subtitle,
          label: data.label,
          supdescription: data.supdescription,
          description: data.description,
          composition: data.composition,
          conseil: data.conseil,
        })

        setVariants(data)
        setDisponibiliteState(data.disponibilite === 'rupture' ? 0 : 1)

        //setDescription(data.description)

        const product = data.product
        setDefaultOption({
          value: `api/products/${product.id}`,
          label: product.title,
        })
        const langage = data.language
        setDefaultOptio({
          value: `api/languages/${langage.id}`,
          label: langage.label,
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
  const option = langages.map((langage) => ({
    value: langage.id.toString(), // Convert the id to string
    label: langage.label,
  }))

  const handleChangeSelect = (selectedOption: any) => {
    const selectedValue = selectedOption ? selectedOption.value : null
    setSelectedProduct(selectedValue)
    setIsChange(true)
  }
  const handleChangeSelectlang = (selectedOption: any) => {
    const selectedValue = selectedOption ? selectedOption.value : null
    setSelectedLangage(selectedValue)
    setIsChang(true)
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
      if (isChang) {
        formData.append('language', selectedLangage)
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
      formData.append('subtitle', values.subtitle)
      formData.append('label', values.label)
      formData.append('supdescription', values.supdescription)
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
          <CardHeader target='variant' label='Modifier Une Produit-en' />
          <div id='variant' className='collapse show'>
            <form onSubmit={formik.handleSubmit} noValidate className='form'>
              <div className='card-body border-top p-9'>
                <div className='row mb-6'>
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
                    <div className='col-lg-6 col-md-6 fv-row'>
                      <label className='col-lg-8 col-md-8 col-form-label fw-bold fs-6'>
                        Langage
                      </label>
                      {isLoadingLangage ? (
                        <span
                          className='indicator-progress fs-4 fw-bold text-primary'
                          style={{display: 'block'}}
                        >
                          Chargement Des Langages...{' '}
                          <span className='spinner-border spinner-border-sm align-middle ms-2'></span>
                        </span>
                      ) : (
                        <Select
                          closeMenuOnSelect
                          components={animatedComponent}
                          isMulti={false}
                          defaultValue={defaultOptio}
                          options={option}
                          onChange={handleChangeSelectlang}
                        />
                      )}
                    </div>
                  </div>
                  <div className='col-lg-6 col-md-4 fv-row'>
                    <label className='col-lg-6 col-md-6 col-form-label required fw-bold fs-6'>
                      Nom produit
                    </label>
                    <input
                      type='text'
                      className='form-control form-control-lg form-control-solid mb-3 mb-lg-0'
                      placeholder='Nom de produit-en'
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
                  <div className='col-lg-6 col-md-4 fv-row'>
                    <label className='col-lg-6 col-md-6 col-form-label required fw-bold fs-6'>
                      Label
                    </label>
                    <input
                      type='text'
                      className='form-control form-control-lg form-control-solid mb-3 mb-lg-0'
                      placeholder='Label-en'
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

                  <div className='col-lg-6 col-md-6 fv-row'>
                    <label className='col-lg-6 col-md-6 col-form-label  fw-bold fs-6'>
                      Sous titre du produit
                    </label>

                    <textarea
                      className='form-control form-control-lg form-control-solid mb-3 mb-lg-0'
                      placeholder=' sous titre du produit-en'
                      {...formik.getFieldProps('subtitle')}
                      rows={10}
                      style={{resize: 'none'}}
                    ></textarea>
                    {formik.touched.subtitle && formik.errors.subtitle && (
                      <div className='fv-plugins-message-container'>
                        <div className='fv-help-block'>{formik.errors.subtitle}</div>
                      </div>
                    )}
                  </div>
                  <div className='col-lg-6 col-md-6 fv-row'>
                    <label className='col-lg-6 col-md-6 col-form-label fw-bold fs-6'>
                      Le sous-description de produit
                    </label>
                    <textarea
                      className='form-control form-control-lg form-control-solid mb-3 mb-lg-0'
                      placeholder='Le sous-description de produit-en'
                      rows={10}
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
                    <ReactEditor
                      config={editorConfig}
                      value={description}
                      onChange={(desc: any) => setDescription(desc)}
                    />
                  </div>
                </div>
                <div className='row mb-6'>
                  <div className='col-lg-12 col-md-12 fv-row'>
                    <label className='col-lg-6 col-md-6 col-form-label fw-bold fs-6'>
                      Conseil
                    </label>
                    <ReactEditor
                      config={editorConfig}
                      value={conseil}
                      onChange={(con: any) => setConseil(con)}
                    />
                  </div>
                </div>
                <div className='row mb-6'>
                  <div className='col-lg-12 col-md-12 fv-row'>
                    <label className='col-lg-6 col-md-6 col-form-label fw-bold fs-6'>
                      Compositions
                    </label>
                    <ReactEditor
                      config={editorConfig}
                      value={composition}
                      onChange={(com: any) => setComposition(com)}
                    />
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
