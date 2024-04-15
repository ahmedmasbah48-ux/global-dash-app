import { ChangeEvent, useEffect, useRef, useState } from 'react'
import { useFormik } from 'formik'
import { FormLabel, apiUrl, processAndAppendImage } from '../../helpers/Helpers'
import { postNotify, frCustomeErrorNotify, errorNotify, encodeHtmlTags, slugGenerator } from '@mbs-dev/react-helpers'
import { ProductProps } from '../../helpers/Props'
import { useParams } from 'react-router-dom'
import { VariantSchema } from '../../helpers/validation/YupSchema'
import { initVariant } from '../../helpers/validation/FormikHelper'
import SubmitButton from '../../components/SubmitButton/SubmitButton'
import ReactSelect from '../../components/ReactSelect'
import useApiRequest from '@mbs-dev/api-request'
import QuillEditor from '@mbs-dev/quill-editor'
import CardHeader from '../../components/CardHeader'


const AddVariant: React.FC = () => {

  const [isloading, setIsLoading] = useState(false)
  const [files, setFiles] = useState<File[]>([])
  const { apiRequest } = useApiRequest()
  const [disponibiliteState, setDisponibiliteState] = useState(1)
  const [imageProcessingProgress, setImageProcessingProgress] = useState(0)
  const [isProcessing, setIsProcessing] = useState(false)
  const [postPogress, setPostPogress] = useState<number>(0)
  const [isPost, setIsPost] = useState(false)
  const fileInputRef = useRef<HTMLInputElement>(null)
  const [isLoadingProduct, setIsLoadingProduct] = useState(false)
  const [products, setProducts] = useState<ProductProps[]>([])
  const [selectedProduct, setSelectedProduct] = useState<any>()
  const { id } = useParams()
  const [description, setDescription] = useState('')
  const [ingredients, setIngredients] = useState('')
  const [howToUse, setHowToUse] = useState('')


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
    label: `${product.title} | ${product.sellingPrice} DH`,
  }))

  const handleChangeSelect = (selectedOption: any) => {
    const selectedValue = selectedOption ? selectedOption.value : null
    setSelectedProduct(selectedValue)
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

      const disponibilite = disponibiliteState === 1 ? 'enstock' : 'rupture'

      // ------- Start Images Proccesing
      setIsProcessing(true)
      setImageProcessingProgress(10)
      await processAndAppendImage(values.image as unknown as File, formData, 'imageFile')
      setImageProcessingProgress(20)
      await processAndAppendImage(values.icon as unknown as File, formData, 'iconFile')
      setImageProcessingProgress(30)

      if (files.length > 0) {
        const totalTasks = files.length
        let completedTasks = 0

        const imagePromises = files.map(async (file) => {
          const fieldName = "variantImages[]"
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

      formData.append('label', values.label)
      formData.append('description', encodeHtmlTags(description))
      formData.append('ingredients', encodeHtmlTags(ingredients))
      formData.append('howToUse', encodeHtmlTags(howToUse))
      formData.append('packing', values.packing)
      formData.append('slug', slug)
      formData.append('reference', values.reference)
      formData.append('barcode', values.barcode)
      formData.append('disponibilite', disponibilite)
      formData.append('sellingPrice', values.sellingPrice)
      formData.append('purchasePriceHT', values.purchasePriceHT)
      formData.append('purchasePriceTTC', values.purchasePriceTTC)
      id ? formData.append('product', id) : formData.append('product', selectedProduct)

      try {
        const response = await apiRequest({
          route: `${apiUrl}/variants`,
          method: 'POST',
          data: formData
        })

        if (response.status === 201) {
          setFiles([])
          if (fileInputRef.current) {
            fileInputRef.current.value = ''
          }
          postNotify('Variant')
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
      <CardHeader target='variant' label='Ajouter Une Variante' />

      <div id='variant' className='collapse show'>
        <form onSubmit={formik.handleSubmit} noValidate className='form'>
          <div className='card-body border-top p-9'>

            <div className='row mb-6'>
              <div className='col-lg-6 col-md-6 fv-row'>
                <label className='col-lg-6 col-md-6 col-form-label required fw-bold fs-6'>Label</label>
                <input
                  type='text'
                  className='form-control form-control-lg form-control-solid mb-3 mb-lg-0'
                  placeholder='Label'
                  {...formik.getFieldProps('label')}
                />
                {formik.touched.label && formik.errors.label && (
                  <div className='fv-plugins-message-container'>
                    <div className='fv-help-block'>{formik.errors.label}</div>
                  </div>
                )}
              </div>

              <div className='col-lg-3 col-md-3 fv-row'>
                <label className='col-lg-6 col-md-6 col-form-label required fw-bold fs-6'>Reference</label>
                <input
                  type='text'
                  className='form-control form-control-lg form-control-solid mb-3 mb-lg-0'
                  placeholder='Reference'
                  {...formik.getFieldProps('reference')}
                />
                {formik.touched.reference && formik.errors.reference && (
                  <div className='fv-plugins-message-container'>
                    <div className='fv-help-block'>{formik.errors.reference}</div>
                  </div>
                )}
              </div>

              <div className='col-lg-3 col-md-3 fv-row'>
                <label className='col-lg-6 col-md-6 col-form-label required fw-bold fs-6'>Code Barre</label>
                <input
                  type='text'
                  className='form-control form-control-lg form-control-solid mb-3 mb-lg-0'
                  placeholder='Code Barre'
                  {...formik.getFieldProps('barcode')}
                />
                {formik.touched.barcode && formik.errors.barcode && (
                  <div className='fv-plugins-message-container'>
                    <div className='fv-help-block'>{formik.errors.barcode}</div>
                  </div>
                )}
              </div>
            </div>

            <div className='row mb-6'>

              <div className='col-lg-3 col-md-6 fv-row'>
                <label className='col-lg-10 col-md-10 col-form-label required fw-bold fs-6'>Prix de vente</label>
                <input
                  type='text'
                  className='form-control form-control-lg form-control-solid mb-3 mb-lg-0'
                  placeholder='Prix de vente'
                  {...formik.getFieldProps('sellingPrice')}
                />
                {formik.touched.sellingPrice && formik.errors.sellingPrice && (
                  <div className='fv-plugins-message-container'>
                    <div className='fv-help-block'>{formik.errors.sellingPrice}</div>
                  </div>
                )}
              </div>


              <div className='col-lg-3 col-md-6 fv-row'>
                <label className='col-lg-10 col-md-10 col-form-label fw-bold fs-6'>Prix d'achat HT</label>
                <input
                  type='text'
                  className='form-control form-control-lg form-control-solid mb-3 mb-lg-0'
                  placeholder={`Prix d'achat HT`}
                  {...formik.getFieldProps('purchasePriceHT')}
                />
                {formik.touched.purchasePriceHT && formik.errors.purchasePriceHT && (
                  <div className='fv-plugins-message-container'>
                    <div className='fv-help-block'>{formik.errors.purchasePriceHT}</div>
                  </div>
                )}
              </div>

              <div className='col-lg-3 col-md-6 fv-row'>
                <label className='col-lg-10 col-md-10 col-form-label fw-bold fs-6'>Prix d'achat TTC</label>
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
                <label className='col-lg-6 col-md-6 col-form-label fw-bold fs-6'>Colisage</label>

                <input
                  type='text'
                  className='form-control form-control-lg form-control-solid mb-3 mb-lg-0'
                  placeholder='Colisage'
                  {...formik.getFieldProps('packing')}
                />
                {formik.touched.packing && formik.errors.packing && (
                  <div className='fv-plugins-message-container'>
                    <div className='fv-help-block'>{formik.errors.packing}</div>
                  </div>
                )}
              </div>



            </div>

            <div className="row mb-6">
              <div className='col-lg-3 col-md-6 fv-row'>
                <label className='col-lg-10 col-md-10 col-form-label required fw-bold fs-6'>
                  Disponibilite
                </label>
                <div className='form-check form-check-custom form-check-solid form-check-info'>
                  <input
                    type='radio'
                    name='disponibiliteState'
                    id='enstock'
                    className='form-check-input form-check-disponibilite'
                    checked={disponibiliteState === 1}
                    onChange={() => setDisponibiliteState(1)}
                    onBlur={formik.handleBlur}
                    value={1}
                  />
                  <label htmlFor='enstock' className='fs-5 ms-2 me-4 col-form-label fw-bold'>
                    En Stock
                  </label>

                  <input
                    type='radio'
                    name='disponibiliteState'
                    id='rupture'
                    className='form-check-input form-check-deactive form-check-disponibilite'
                    checked={disponibiliteState === 0}
                    onChange={() => setDisponibiliteState(0)}
                    onBlur={formik.handleBlur}
                    value={0}
                  />
                  <label htmlFor='rupture' className='fs-5 ms-2 col-form-label fw-bold'>
                    Rupture
                  </label>

                </div>
              </div>
            </div>

            <div className="row mb-6">
              <div className="col-lg-12 col-md-12 fv-row">
                <FormLabel value='Description' isRequired={false} />
                <QuillEditor value={description} onChange={setDescription} />
              </div>
            </div>

            <div className="row mb-6">
              <div className="col-lg-12 col-md-12 fv-row">
                <FormLabel value={`Conseils d'Utilisation`} isRequired={false} />
                <QuillEditor value={howToUse} onChange={setHowToUse} />
              </div>
            </div>
            <div className="row mb-6">
              <div className="col-lg-12 col-md-12 fv-row">
                <FormLabel value={`Ingrédients`} isRequired={false} />
                <QuillEditor value={ingredients} onChange={setIngredients} />
              </div>
            </div>

            <div className='row mb-6'>
              <div className='col-lg-4 col-md-4 fv-row'>
                <label className='col-lg-10 col-md-10 col-form-label required fw-bold fs-6'>Icone</label>
                <input
                  type="file"
                  accept=".png, .jpg, .jpeg, .webp"
                  required
                  className='form-control form-control-lg form-control-solid mb-3 mb-lg-0'
                  onChange={(e: ChangeEvent<HTMLInputElement>) => {
                    if (e.target.files && e.target.files[0]) {
                      formik.setFieldValue('icon', e.target.files[0])
                    }
                  }}
                />
                {formik.touched.icon && formik.errors.icon && (
                  <div className='fv-plugins-message-container'>
                    <div className='fv-help-block'>{formik.errors.icon}</div>
                  </div>
                )}
              </div>

              <div className='col-lg-4 col-md-4 fv-row'>
                <label className='col-lg-10 col-md-10 col-form-label required fw-bold fs-6'>Miniature</label>
                <input
                  type="file"
                  accept=".png, .jpg, .jpeg, .webp"
                  required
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

              <div className='col-lg-4 col-md-4 fv-row'>
                <label className='col-lg-10 col-md-10 col-form-label fw-bold fs-6'>Autre Images</label>

                <input
                  ref={fileInputRef}
                  onChange={(e: ChangeEvent<HTMLInputElement>) => {
                    const { files } = e.target
                    if (files) {
                      setFiles(Array.from(files))
                    }
                  }}
                  type="file"
                  name="variantImages"
                  accept=".png, .jpg, .jpeg, .webp"
                  className='form-control form-control-lg form-control-solid'
                  multiple
                />
              </div>
            </div>

            <div className="row mb-6">
              {
                id ?
                  null
                  :
                  <div className='col-lg-6 col-md-6 fv-row'>
                    <label className='col-lg-6 col-md-6 col-form-label required fw-bold fs-6'>Produit</label>
                    {
                      !isLoadingProduct ?
                        <ReactSelect options={options} onChange={handleChangeSelect} />
                        :
                        <span className='indicator-progress fs-4 fw-bold text-primary' style={{ display: 'block' }}>
                          Chargement Des Produits...{' '}
                          <span className='spinner-border spinner-border-sm align-middle ms-2'></span>
                        </span>
                    }
                  </div>
              }
            </div>
          </div>

          <div className='card-footer d-flex justify-content-between py-6 px-9'>
            <div className="row w-100">
              <div className="col-8 text-start">
                {
                  isProcessing ?
                    <>
                      <h5 className='text-info '>Images processing... {Math.floor(imageProcessingProgress)} %</h5>
                      <div className="processing">
                        <div className="process i-process" style={{ width: `${imageProcessingProgress}%` }}></div>
                      </div>
                    </>
                    :
                    ''
                }

                {
                  isPost ?
                    <>
                      <h5 className='text-success '>Request processing... {postPogress} %</h5>
                      <div className="processing">
                        <div className="process r-process" style={{ width: `${postPogress}%` }}></div>
                      </div>
                    </>
                    :
                    ''
                }

              </div>
              <div className="col-4 text-end">
                <SubmitButton isLoading={isloading} buttonLabel='Enregistrer les modifications' />
              </div>
            </div>
          </div>
        </form>
      </div>
    </div>
  )
}

export default AddVariant