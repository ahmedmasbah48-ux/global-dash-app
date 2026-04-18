import {ChangeEvent, useEffect, useRef, useState, useMemo} from 'react'
import {useFormik} from 'formik'
import {FormLabel, apiUrl, processAndAppendImage} from '../../helpers/Helpers'
import {
  postNotify,
  frCustomeErrorNotify,
  errorNotify,
  encodeHtmlTags,
  slugGenerator,
} from '@mbs-dev/react-helpers'
import {ProductProps, LanguageProps} from '../../helpers/Props'
import {useParams} from 'react-router-dom'
import {VariantSchema} from '../../helpers/validation/YupSchema'
import {initVariant} from '../../helpers/validation/FormikHelper'
import SubmitButton from '../../components/SubmitButton/SubmitButton'
import ReactSelect from '../../components/ReactSelect'
import useApiRequest from '@mbs-dev/api-request'
import QuillEditor from '@mbs-dev/quill-editor'
import CardHeader from '../../components/CardHeader'
import ReactEditor, {config} from '@mbs-dev/react-editor'

const AddVariant: React.FC = () => {
  const [isloading, setIsLoading] = useState(false)
  const [files, setFiles] = useState<File[]>([])
  const {apiRequest} = useApiRequest()
  const [disponibiliteState, setDisponibiliteState] = useState(1)
  const [imageProcessingProgress, setImageProcessingProgress] = useState(0)
  const [isProcessing, setIsProcessing] = useState(false)
  const [postPogress, setPostPogress] = useState<number>(0)
  const [isPost, setIsPost] = useState(false)
  const fileInputRef = useRef<HTMLInputElement>(null)
  const [isLoadingProduct, setIsLoadingProduct] = useState(false)
  const [isLoadingLangage, setIsLoadingLangage] = useState(false)
  const [products, setProducts] = useState<ProductProps[]>([])
  const [langages, setLangages] = useState<LanguageProps[]>([])
  const [selectedProduct, setSelectedProduct] = useState<any>()
  const [selectedLangage, setSelectedLangage] = useState<any>()
  const {id} = useParams()
  const [description, setDescription] = useState('')
  const [subtitle, setSubtitle] = useState('')
  const [supdescription, setSupdescription] = useState('')
  const [composition, setComposition] = useState('')
  const [conseil, setConseil] = useState('')
  const editorConfig = useMemo(() => config(false), [])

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

  const options = products.map((product: any) => ({
    value: product.id,
    label: `${product.title}`,
  }))

  const option = langages.map((langage: any) => ({
    value: langage.id,
    label: `${langage.label} `,
  }))

  const handleChangeSelect = (selectedOption: any) => {
    const selectedValue = selectedOption ? selectedOption.value : null
    setSelectedProduct(selectedValue)
  }
  const handleChangeSelectlang = (selectedOption: any) => {
    const selectedValue = selectedOption ? selectedOption.value : null
    setSelectedLangage(selectedValue)
  }
  // ---------- Get Products End

  const formik = useFormik({
    initialValues: initVariant,
    validationSchema: VariantSchema,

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

      if (files.length > 0) {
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
      // ------- End Images Proccesing

      setIsProcessing(false)
      setImageProcessingProgress(0)
      setIsPost(true)
      const slug = `${slugGenerator(values.label)}`

      formData.append('title', values.title)
      formData.append('subtitle', values.subtitle)
      formData.append('label', values.label)
      formData.append('supdescription', values.supdescription)
      formData.append('description', encodeHtmlTags(description))
      formData.append('composition', encodeHtmlTags(composition))
      formData.append('conseil', encodeHtmlTags(conseil))
      formData.append('product', selectedProduct)
      formData.append('language', selectedLangage)

      try {
        const response = await apiRequest({
          route: `${apiUrl}/translates`,
          method: 'POST',
          data: formData,
        })

        if (response.status === 201) {
          setFiles([])
          if (fileInputRef.current) {
            fileInputRef.current.value = ''
          }
          postNotify('Translate')
          setIsLoading(false)
          setIsPost(false)
          setPostPogress(0)
        }
      } catch {
        frCustomeErrorNotify()
        setIsLoading(false)
      }
    },
  })

  return (
    <div className='card mb-5 mb-xl-10'>
      <CardHeader target='variant' label='Ajouter Un Produit-en' />

      <div id='variant' className='collapse show'>
        <form onSubmit={formik.handleSubmit} noValidate className='form'>
          <div className='card-body border-top p-9'>
            <div className='row mb-6'>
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

                {id ? null : (
                  <div className='col-lg- col-md-6 fv-row'>
                    <label className='col-lg-6 col-md-6 col-form-label required fw-bold fs-6'>
                      Langage
                    </label>
                    {!isLoadingLangage ? (
                      <ReactSelect options={option} onChange={handleChangeSelectlang} />
                    ) : (
                      <span
                        className='indicator-progress fs-4 fw-bold text-primary'
                        style={{display: 'block'}}
                      >
                        Loading Languages...{' '}
                        <span className='spinner-border spinner-border-sm align-middle ms-2'></span>
                      </span>
                    )}
                  </div>
                )}
              </div>
            </div>
            <div className='row mb-6'>
              <div className='col-lg-6 col-md-6 fv-row'>
                <label className='col-lg-6 col-md-6 col-form-label required fw-bold fs-6'>
                  Nom produit
                </label>
                <input
                  type='text'
                  className='form-control form-control-lg form-control-solid mb-3 mb-lg-0'
                  placeholder='Nom de produit-en'
                  {...formik.getFieldProps('title')}
                />
                {formik.touched.title && formik.errors.title && (
                  <div className='fv-plugins-message-container'>
                    <div className='fv-help-block'>{formik.errors.title}</div>
                  </div>
                )}
              </div>

              <div className='col-lg-6 col-md-3 fv-row'>
                <label className='col-lg-6 col-md-6 col-form-label required fw-bold fs-6'>
                  Label
                </label>
                <input
                  type='text'
                  className='form-control form-control-lg form-control-solid mb-3 mb-lg-0'
                  placeholder='Label-en'
                  {...formik.getFieldProps('label')}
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
                  placeholder='sous titre du produit-en'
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
                <label className='col-lg-6 col-md-6 col-form-label  fw-bold fs-6'>
                  Le sous-description de produit
                </label>

                <textarea
                  className='form-control form-control-lg form-control-solid mb-3 mb-lg-0'
                  placeholder='Le sous-description de produit-en'
                  {...formik.getFieldProps('supdescription')}
                  rows={10}
                  style={{resize: 'none'}}
                ></textarea>
                {formik.touched.supdescription && formik.errors.supdescription && (
                  <div className='fv-plugins-message-container'>
                    <div className='fv-help-block'>{formik.errors.supdescription}</div>
                  </div>
                )}
              </div>
            </div>
            <div className='row mb-6'>
              <div className='col-lg-12 col-md-12 fv-row'>
                <FormLabel value='Description' isRequired={false} />
                <ReactEditor
                  config={editorConfig}
                  value={description}
                  onChange={(desc: any) => setDescription(desc)}
                />
              </div>
            </div>

            <div className='row mb-6'>
              <div className='col-lg-12 col-md-12 fv-row'>
                <FormLabel value={`Conseils d'Utilisation`} isRequired={false} />
                <ReactEditor
                  config={editorConfig}
                  value={conseil}
                  onChange={(con: any) => setConseil(con)}
                />
              </div>
            </div>

            <div className='row mb-6'>
              <div className='col-lg-12 col-md-12 fv-row'>
                <FormLabel value={`Compositions`} isRequired={false} />
                <ReactEditor
                  config={editorConfig}
                  value={composition}
                  onChange={(com: any) => setComposition(com)}
                />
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

export default AddVariant
