import { ChangeEvent, useEffect, useRef, useState } from 'react'
import { useFormik } from 'formik'
import { VMultiImgUrl, apiUrl, variantIconUrl, variantImgUrl, processAndAppendImage } from '../../helpers/Helpers'
import { DefaultOptionProps, ProductProps, VariantProps } from '../../helpers/Props'
import { deleteNotify, frCustomeErrorNotify, updateNotify, errorNotify, decodeHtmlTags, encodeHtmlTags, slugGenerator } from '@mbs-dev/react-helpers'
import { useParams } from 'react-router-dom'
import { Loading } from '../../components/Loading/Loading'
import { AxiosRequestHeaders } from 'axios'
import { VariantSchema } from '../../helpers/validation/YupSchema'
import { initVariant } from '../../helpers/validation/FormikHelper'
import SubmitButton from '../../components/SubmitButton/SubmitButton'
import Select from 'react-select'
import makeAnimated from 'react-select/animated'
import CardHeader from '../../components/CardHeader'
import LoadingScreen from '../../components/Loading/LoadingScreen'
import useApiRequest from '@mbs-dev/api-request'
import QuillEditor from '@mbs-dev/quill-editor'


const UpdateVariant: React.FC = () => {

  //----------- Global
  const { apiRequest } = useApiRequest()
  const { id } = useParams()
  const [variants, setVariants] = useState<VariantProps>()
  const [disponibiliteState, setDisponibiliteState] = useState(1)
  const [description, setDescription] = useState('')
  const [ingredients, setIngredients] = useState('')
  const [howToUse, setHowToUse] = useState('')

  //----------- Image State
  const [imageLoadingState, setImageLoadingState] = useState<Record<number, boolean>>({})
  const [newImageFile, setNewImageFile] = useState<File | any>(null)
  const [newIconFile, setNewIconFile] = useState<File | any>(null)
  const [newMultiImage, setNewMultiImage] = useState<File | any>(null)
  const [files, setFiles] = useState<File[]>([])
  const [multiImages, setMultiImages] = useState<File[]>([])
  const [imageProcessingProgress, setImageProcessingProgress] = useState(0)
  const newMultiImageInputRef = useRef<HTMLInputElement>(null)
  const newImageInputRef = useRef<HTMLInputElement>(null)
  const newIconInputRef = useRef<HTMLInputElement>(null)
  const [isNewImageFile, setIsNewImageFile] = useState(false)

  //----------- Loading State
  const [isloading, setIsLoading] = useState(false)
  const [isLoadingProduct, setIsLoadingProduct] = useState(false)
  const [isLoadingVariant, setIsLoadingVariant] = useState(false)
  const [isProcessing, setIsProcessing] = useState(false)

  //----------- Product Select
  const [products, setProducts] = useState<ProductProps[]>([])
  const [defaultOption, setDefaultOption] = useState<DefaultOptionProps>()
  const [selectedProduct, setSelectedProduct] = useState<any>()
  const [isChange, setIsChange] = useState(false)
  const animatedComponents = makeAnimated()

  // ---------- Start Fetch Products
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
  // ---------- End Fetch Products

  // ---------- Start Fetch Variant
  const fetchVariantData = async () => {
    try {
      setIsLoadingVariant(true)
      const response = await apiRequest({
        route: `${apiUrl}/variants/${id}.json`,
        method: 'GET',
        headers: ({ "Content-Type": "application/json" } as AxiosRequestHeaders)
      })

      if (response.status === 200) {
        formik.setValues({
          label: response.data.label,
          reference: response.data.reference,
          barcode: response.data.barcode,
          sellingPrice: response.data.sellingPrice,
          purchasePriceHT: response.data.purchasePriceHT,
          purchasePriceTTC: response.data.purchasePriceTTC,
          image: response.data.image,
          icon: response.data.icon,
          packing: response.data.packing,
        })

        setVariants(response.data)
        setDisponibiliteState(response.data.disponibilite === 'rupture' ? 0 : 1)
        const product = response.data.product
        const item = ({
          value: `api/products/${product.id}`,
          label: `${product.title}`,
        })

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


        setDefaultOption(item)
        setIsLoadingVariant(false)

      } else {
        setIsLoadingVariant(false)
      }

    } catch {
      // frCustomeErrorNotify()
      errorNotify('------------')
      setIsLoadingVariant(false)
    }
  }

  useEffect(() => {
    fetchVariantData()
  }, [])
  // ---------- End Fetch Variant

  const options = products.map((product: any) => ({
    value: product.id,
    label: `${product.title}`,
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

      // ------- Start Images Proccesing
      if (newImageFile) {
        setIsProcessing(true)
        setImageProcessingProgress(10)
        await processAndAppendImage(newImageFile as File, formData, 'newImageFile')
        setImageProcessingProgress(20)
        setIsNewImageFile(true)
      }

      if (newIconFile) {
        setIsProcessing(true)
        setImageProcessingProgress(isNewImageFile ? 30 : 20)
        await processAndAppendImage(newIconFile as File, formData, 'newIconFile')
        setImageProcessingProgress(isNewImageFile ? 40 : 30)
      }

      if (files.length > 0) {
        setIsProcessing(true)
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

      const disponibilite = disponibiliteState === 1 ? 'enstock' : 'rupture'
      const slug = `${slugGenerator(values.label)}`

      formData.append('label', values.label)
      formData.append('description', encodeHtmlTags(description))
      formData.append('ingredients', encodeHtmlTags(ingredients))
      formData.append('howToUse', encodeHtmlTags(howToUse))
      formData.append('slug', slug)
      formData.append('packing', values.packing ? values.packing : '')
      formData.append('reference', values.reference)
      formData.append('barcode', values.barcode)
      formData.append('disponibilite', disponibilite)
      formData.append('sellingPrice', values.sellingPrice)
      formData.append('purchasePriceHT', values.purchasePriceHT ? values.purchasePriceHT : '')
      formData.append('purchasePriceTTC', values.purchasePriceTTC ? values.purchasePriceTTC : '')

      try {
        const response = await apiRequest({
          route: `${apiUrl}/update-variant/${id}`,
          method: 'POST',
          data: formData
        })

        if (response.status === 200) {
          updateNotify('Variant')
          fetchVariantData()
          setNewImageFile(null)
          setImageProcessingProgress(0)
          if (newImageInputRef.current) {
            newImageInputRef.current.value = ''
          }
          if (newIconInputRef.current) {
            newIconInputRef.current.value = ''
          }
          if (newMultiImageInputRef.current) {
            newMultiImageInputRef.current.value = ''
          }
          setFiles([])
          setIsProcessing(false)
          setIsLoading(false)
        }
      } catch {
        frCustomeErrorNotify()
        setIsLoading(false)
      }
    },
  })

  const handleImageChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    if (e.target.files && e.target.files.length > 0) {
      setNewImageFile(e.target.files[0])
    }
  }

  const handleIconChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    if (e.target.files && e.target.files.length > 0) {
      setNewIconFile(e.target.files[0])
    }
  }

  const handleMultiImageChange = (e: React.ChangeEvent<HTMLInputElement>, index: number) => {
    if (e.target.files && e.target.files[0]) {
      const updatedImages = [...multiImages]
      updatedImages[index] = e.target.files[0]
      setMultiImages(updatedImages)
      setNewMultiImage(e.target.files[0])
    }
  }

  const DeleteImage = async (imageId: number) => {
    try {
      const response = await apiRequest({
        route: `${apiUrl}/variant_images/${imageId}`,
        method: 'DELETE',
      })

      if (response.status === 204) {
        deleteNotify('Image')
        fetchVariantData()
      }
    } catch {
      frCustomeErrorNotify()
    }
  }

  const UpdateImage = async (imageId: number, index: number) => {
    try {
      if (multiImages[index] === undefined) {
        errorNotify('Aucune image sélectionnée')
      } else {
        const formData = new FormData()
        setImageLoadingState((prevState) => ({ ...prevState, [imageId]: true }))

        const imagefileFieldName = 'newMultiImage'
        await processAndAppendImage(newMultiImage as File, formData, imagefileFieldName)

        const response = await apiRequest({
          route: `${apiUrl}/update-variant-images/${imageId}`,
          method: 'POST',
          data: formData,
        })

        if (response.status === 200) {
          setImageLoadingState((prevState) => ({ ...prevState, [imageId]: false }))
          updateNotify('Image')
          fetchVariantData()
          setNewMultiImage(null)
        }
      }
    } catch {
      frCustomeErrorNotify()
    }
  }

  return (
    <>
      {
        isLoadingVariant ?
          <LoadingScreen />
          :
          <>
            <div className='card mb-5 mb-xl-10'>
              <CardHeader target='variant' label='Modifier Une Variante' />

              <div id='variant' className='collapse show'>
                <form onSubmit={formik.handleSubmit} noValidate className='form'>
                  <div className='card-body border-top p-9'>

                    <div className='row mb-6'>
                      <div className='col-lg-3 col-md-4 fv-row'>
                        <label className='col-lg-6 col-md-6 col-form-label required fw-bold fs-6'>Label</label>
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

                      <div className='col-lg-3 col-md-4 fv-row'>
                        <label className='col-lg-6 col-md-6 col-form-label required fw-bold fs-6'>Reference</label>
                        <input
                          type='text'
                          className='form-control form-control-lg form-control-solid mb-3 mb-lg-0'
                          placeholder='Reference'
                          name='reference'
                          onChange={formik.handleChange}
                          onBlur={formik.handleBlur}
                          value={formik.values.reference}
                        />
                        {formik.touched.reference && formik.errors.reference && (
                          <div className='fv-plugins-message-container'>
                            <div className='fv-help-block'>{formik.errors.reference}</div>
                          </div>
                        )}
                      </div>

                      <div className='col-lg-3 col-md-3 fv-row'>
                        <label className='col-lg-6 col-md-6 col-form-label fw-bold fs-6'>Code Barre</label>

                        <input
                          type='text'
                          className='form-control form-control-lg form-control-solid mb-3 mb-lg-0'
                          placeholder='Code Barre'
                          name='barcode'
                          onChange={formik.handleChange}
                          onBlur={formik.handleBlur}
                          value={formik.values.barcode}
                        />
                        {formik.touched.barcode && formik.errors.barcode && (
                          <div className='fv-plugins-message-container'>
                            <div className='fv-help-block'>{formik.errors.barcode}</div>
                          </div>
                        )}
                      </div>

                      <div className='col-lg-3 col-md-4 fv-row'>
                        <label className='col-lg-6 col-md-6 col-form-label required fw-bold fs-6'>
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

                    <div className='row mb-6'>

                      <div className='col-lg-3 col-md-6 fv-row'>
                        <label className='col-lg-6 col-md-6 col-form-label required fw-bold fs-6'>Prix de Variant</label>
                        <input
                          type='text'
                          className='form-control form-control-lg form-control-solid mb-3 mb-lg-0'
                          placeholder='Prix de Variant'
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

                      <div className='col-lg-3 col-md-6 fv-row'>
                        <label className='col-lg-6 col-md-6 col-form-label fw-bold fs-6'>Prix d'achat HT</label>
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
                        <label className='col-lg-6 col-md-6 col-form-label fw-bold fs-6'>Prix d'achat TTC</label>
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

                      <div className='col-lg-3 col-md-3 fv-row'>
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

                    <div className='row mb-6 '>
                      <div className='col-lg-4 col-md-4 fv-row'>
                        <label className='col-lg-6 col-md-6 col-form-label fw-bold fs-6'>Nouveau Icone</label>
                        <input
                          ref={newIconInputRef}
                          type="file"
                          name="icon"
                          accept=".png, .jpg, .jpeg, .webp"
                          className='form-control form-control-lg form-control-solid mb-3 mb-lg-0'
                          onChange={handleIconChange} />
                        {false && newIconFile ? (
                          <div className='d-flex align-items-center position-absolute'>
                            <div className='symbol symbol-70px'>
                              <img src={URL.createObjectURL(newIconFile)} alt=''
                                className='w-100 shadow rounded mt-3' style={{ height: '140px' }} />
                            </div>
                          </div>
                        ) : (
                          ''
                        )}
                      </div>

                      <div className='col-lg-4 col-md-4 fv-row'>
                        <label className='col-lg-6 col-md-6 col-form-label fw-bold fs-6'>Nouveau Miniature</label>
                        <input
                          ref={newImageInputRef}
                          type="file"
                          name="image"
                          accept=".png, .jpg, .jpeg, .webp"
                          className='form-control form-control-lg form-control-solid mb-3 mb-lg-0'
                          onChange={handleImageChange} />
                        {false && newImageFile ? (
                          <div className='d-flex align-items-center position-absolute'>
                            <div className='symbol symbol-70px'>
                              <img src={URL.createObjectURL(newImageFile)} alt=''
                                className='w-100 shadow rounded mt-3' style={{ height: '140px' }} />
                            </div>
                          </div>
                        ) : (
                          ''
                        )}
                      </div>

                      <div className='col-lg-4 col-md-4 fv-row'>
                        <label className='col-lg-9 col-md-9 col-form-label fw-bold fs-6'>Autre Images</label>
                        <input
                          ref={newMultiImageInputRef}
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
                      <div className='col-lg-6 col-md-6 fv-row'>
                        <label className='col-lg-8 col-md-8 col-form-label fw-bold fs-6'>
                          Produit
                        </label>
                        {
                          isLoadingProduct
                            ?
                            <span className='indicator-progress fs-4 fw-bold text-primary' style={{ display: 'block' }}>
                              Chargement Des Produits...{' '}
                              <span className='spinner-border spinner-border-sm align-middle ms-2'></span>
                            </span>
                            :
                            <Select
                              closeMenuOnSelect
                              components={animatedComponents}
                              isMulti={false}
                              defaultValue={defaultOption}
                              options={options}
                              onChange={handleChangeSelect}
                            />
                        }
                      </div>
                    </div>

                    <div className="row mb-6">
                      <div className='col-lg-3 col-md-4 fv-row'>
                        <label className='col-lg-6 col-md-6 col-form-label fw-bold fs-6'>Icone Actuelle</label>
                        <div className='d-flex align-items-center'>
                          <div className='symbolsymbol-70px old-image'>
                            {newIconFile ?
                              <img
                                src={URL.createObjectURL(newIconFile)}
                                className='w-100 shadow rounded' style={{ height: '140px' }}
                                alt=''
                              />
                              :
                              <img
                                src={`${variantIconUrl}/${formik.values.icon}`}
                                className='w-100 shadow rounded' style={{ height: '140px' }}
                                alt=''
                              />
                            }
                          </div>
                        </div>

                      </div>

                      <div className='col-lg-3 col-md-4 fv-row'>
                        <label className='col-lg-6 col-md-6 col-form-label fw-bold fs-6'>l'Image Actuelle</label>

                        <div className='d-flex align-items-center'>
                          <div className='symbolsymbol-70px old-image'>
                            {newImageFile ?
                              <img
                                src={URL.createObjectURL(newImageFile)}
                                className='w-100 shadow rounded' style={{ height: '140px' }}
                                alt=''
                              />
                              :
                              <img
                                src={`${variantImgUrl}/${formik.values.image}`}
                                className='w-100 shadow rounded' style={{ height: '140px' }}
                                alt=''
                              />
                            }

                          </div>
                        </div>

                      </div>
                    </div>
                  </div>

                  <div className='card-footer d-flex justify-content-between py-6 px-9'>
                    <div className="row w-100">
                      <div className="col-8 text-start">
                        {isProcessing ?
                          <>
                            <h5 className='text-info'>Images processing... {Math.floor(imageProcessingProgress)} %</h5>
                            <div className="processing">
                              <div className="process" style={{ width: `${imageProcessingProgress}%` }}></div>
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
            {variants?.variantImages && variants?.variantImages.length > 0 ?
              <div className="card mb-5 mb-xl-10">
                <CardHeader target='sub' label='List Des Images' />
                <div id='sub' className='collapse show' >
                  <div className='card-body border-top p-9 d-flex justify-content-start flex-wrap'>
                    {variants?.variantImages.map((item) => {
                      return (
                        <div key={item.id}>
                          <div className="img-card shadow rounded mx-2 mb-5" >
                            <div className="edit-parent d-flex justify-content-between">
                              <div className="delete-img" onClick={() => DeleteImage(item.id)}>
                                <i className='bi bi-trash-fill fs-1 del-icon'></i>
                              </div>
                              <div className="update-img" onClick={() => UpdateImage(item.id, item.id)}>
                                {imageLoadingState[item.id] ? (
                                  <div className="load">
                                    <Loading />
                                  </div>
                                ) : (
                                  <i className='bi bi-pen-fill fs-4 update-icon'></i>
                                )}
                              </div>
                            </div>
                            <div className="img-parent w-100">
                              {multiImages[item.id] ?
                                <img
                                  key={item.id}
                                  src={URL.createObjectURL(multiImages[item.id])}
                                  alt={`img-${item.id}`}
                                  className='w-100 multi-img rounded'
                                />
                                :
                                <img
                                  key={item.id}
                                  src={`${VMultiImgUrl}/${item.image}`}
                                  alt={`img-${item.id}`}
                                  className='w-100 multi-img rounded'
                                />
                              }
                            </div>
                            <div className="action pos-r fixed-bottom d-flex justify-content-center">
                              <input
                                type="file"
                                name={`multiImage-${item.id}`}
                                accept=".png, .jpg, .jpeg, .webp"
                                className='form-control form-control-lg form-control-solid mb-3 mb-lg-0'
                                onChange={(e) => handleMultiImageChange(e, item.id)}
                              />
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

export default UpdateVariant